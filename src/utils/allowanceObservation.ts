import { checkChain, checkPosition, verifyLogIdentity } from './walletIdentity';
import { waitForTransactionReceipt } from 'viem/actions';
import type { Hash, PublicClient, Transaction, TransactionReceipt } from 'viem';
import {
  exactlyOne,
  nonceBlock,
  nonceTaken,
  readSafeExecution,
  verifyReceipt,
  verifySponsored,
  type Connector,
  type Mode,
  type SafeIntent,
  type Wallet
} from './allowanceEvidence';

export type Observed = { originalHash: Hash; transactionHash?: Hash; status: 'success' | 'reverted' | 'cancelled' | 'replaced' };
const same = (a: string | null | undefined, b: string | null | undefined) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
const validHash = (value: unknown): value is Hash => typeof value === 'string' && /^0x[0-9a-f]{64}$/i.test(value) && !/^0x0+$/i.test(value);

function sameCall(before: Transaction, after: Transaction) {
  return same(before.to, after.to) && same(before.input, after.input) && typeof before.value === 'bigint' && before.value === after.value;
}

const validDestination = (to: unknown) => typeof to === 'string' && /^0x[0-9a-f]{40}$/i.test(to);

function validate(tx: Transaction, receipt: TransactionReceipt) {
  if (
    !validHash(tx.hash) ||
    !sameDestination(tx, receipt) ||
    !same(receipt.transactionHash, tx.hash) ||
    !same(receipt.from, tx.from) ||
    tx.blockNumber !== receipt.blockNumber ||
    !validHash(tx.blockHash) ||
    !same(tx.blockHash, receipt.blockHash) ||
    !/^0x([a-f0-9]{2})*$/i.test(tx.input) ||
    typeof tx.value !== 'bigint' ||
    tx.value < 0n
  )
    throw Error('Inconsistent mined transaction');
}

function sameDestination(tx: Transaction, receipt: TransactionReceipt) {
  if (tx.to === null || receipt.to === null) return tx.to === null && receipt.to === null && validDestination(receipt.contractAddress);
  return validDestination(tx.to) && same(tx.to, receipt.to);
}

// One wall-clock budget covers RPC retries, historical reads and the
// watcher. The guard prevents late responses starting another RPC.
export async function withinReadWindow<T>(
  client: PublicClient,
  ms: number,
  work: (reader: PublicClient, remaining: () => number) => Promise<T>
) {
  const end = Date.now() + ms;
  let active = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const remaining = () => {
    const left = end - Date.now();
    if (!active || left <= 0) throw Error('Observation expired.');
    return left;
  };
  const reader = new Proxy(client, {
    get(target, key) {
      const field = Reflect.get(target, key);
      if (typeof field !== 'function') return field;
      return (...args: unknown[]) => {
        remaining();
        return Reflect.apply(field, target, args);
      };
    }
  });
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      active = false;
      reject(Error('Receipt observation timed out.'));
    }, ms);
  });
  try {
    return await Promise.race([work(reader, remaining), expired]);
  } finally {
    active = false;
    clearTimeout(timer);
  }
}

async function consumedBlock(client: PublicClient, before: Transaction) {
  const tip = await client.getBlockNumber({ cacheTime: 0 });
  return nonceBlock(tip, async (blockNumber) => {
    const count = await client.getTransactionCount({ address: before.from, blockNumber });
    if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid account nonce');
    return count > before.nonce;
  });
}

async function transactionAt(client: PublicClient, before: Transaction, height: bigint, chainId: number, allowInvalidation = false) {
  const block = await client.getBlock({ blockNumber: height, includeTransactions: true });
  if (allowInvalidation) for (const tx of block.transactions) checkChain(chainId, tx);
  const matches = block.transactions.filter((tx) => same(tx.from, before.from) && tx.nonce === before.nonce);
  if (
    allowInvalidation &&
    matches.length === 0 &&
    block.number === height &&
    (await nonceTaken(client, before.from, before.nonce, before.hash, block))
  )
    return null;
  const tx = matches[0];
  if (
    matches.length !== 1 ||
    block.number !== height ||
    tx.blockNumber !== height ||
    !same(tx.blockHash, block.hash) ||
    !validHash(tx.hash)
  )
    throw Error('No unique transaction for the submitted nonce');
  checkChain(chainId, tx);
  const transactionIndex = block.transactions.indexOf(tx);
  checkPosition(tx, { transactionIndex });
  return { ...tx, transactionIndex };
}

function sameTransaction(tx: Transaction, other: Transaction) {
  return same(tx.hash, other.hash) && same(tx.from, other.from) && tx.nonce === other.nonce && sameCall(tx, other);
}

export function observer(binding: Wallet, mode: Mode, claim: SafeIntent) {
  const { owner, chainId } = binding;
  let original: Transaction | undefined;
  return async (rpc: PublicClient, hash: Hash, connector?: Connector): Promise<Observed> =>
    withinReadWindow(rpc, 60_000, async (client, remaining): Promise<Observed> => {
      let sponsor: Transaction | undefined;
      const onNetwork = async () => {
        if (client.chain?.id !== chainId || (await client.getChainId()) !== chainId) throw Error('Original network unavailable');
      };
      await onNetwork();
      if (!validHash(hash)) throw Error('Unexpected submission hash');
      if (mode === 'safe') {
        const found = await readSafeExecution(client, connector, { ...binding, safe: claim }, hash);
        if (found.status === 'queued') throw Error('Still queued.');
        if (found.status === 'cancelled') return { originalHash: hash, status: 'cancelled' };
        return { originalHash: hash, transactionHash: found.transactionHash, status: found.status };
      }

      async function result(receipt: TransactionReceipt, tx?: Transaction): Promise<Observed> {
        if (
          !validHash(receipt.transactionHash) ||
          !validHash(receipt.blockHash) ||
          typeof receipt.blockNumber !== 'bigint' ||
          receipt.blockNumber < 0n ||
          (receipt.status !== 'success' && receipt.status !== 'reverted')
        )
          throw Error('Incomplete receipt');
        checkChain(chainId, tx, receipt);
        verifyLogIdentity(receipt, tx);
        if (receipt.status === 'reverted' && receipt.logs.length) throw Error('Conflicting revert evidence');
        const exact = same(receipt.transactionHash, hash);
        const sender = same(receipt.from, owner);
        let replaced = false;
        if (!sender || sponsor) {
          if (sender || original || !exact || tx) throw Error('Unrelated executor');
          const mined = await verifySponsored(client, binding, claim, receipt);
          if (sponsor && !sameTransaction(sponsor, mined)) throw Error('Conflicting sponsor call');
        } else {
          if (tx) validate(tx, receipt);
          if (!exact) {
            if (!tx || !original || tx.nonce !== original.nonce || !same(tx.from, owner)) throw Error('Unbound replacement');
            replaced = !sameCall(original, tx);
          } else if (original) {
            checkPosition(original, receipt);
            if (!sameDestination(original, receipt) || (tx && !sameTransaction(original, tx))) throw Error('Conflicting original call');
          }
          if (!replaced) {
            if (!same(receipt.to, claim.target)) await verifySponsored(client, binding, claim, receipt);
            else if (mode === 'delegated') {
              await verifyReceipt(client, receipt, chainId);
              if (receipt.status === 'success' && !exactlyOne(receipt.logs, binding, claim)) throw Error('Missing delegated result');
            }
          }
        }
        await onNetwork();
        return { originalHash: hash, transactionHash: receipt.transactionHash, status: replaced ? 'replaced' : receipt.status };
      }

      const discover = async ({ hash: asked }: { hash: Hash }) => {
        if (!same(hash, asked)) throw Error('Unexpected transaction lookup');
        if (original || sponsor) return (original ?? sponsor)!;
        const tx = await client.getTransaction({ hash });
        checkChain(chainId, tx);
        if (
          !same(tx.hash, hash) ||
          !validDestination(tx.from) ||
          !Number.isSafeInteger(tx.nonce) ||
          tx.nonce < 0 ||
          !validDestination(tx.to) ||
          typeof tx.value !== 'bigint' ||
          tx.value < 0n ||
          !/^0x([0-9a-f]{2})*$/i.test(tx.input)
        )
          throw Error('Missing original transaction evidence');
        // A read started before expiry may still return proof. Store it
        // once for this operation. Only a live attempt can keep polling.
        if (same(tx.from, owner)) original ??= tx;
        else sponsor = tx;
        remaining();
        return tx;
      };
      // Capture the original even if the receipt endpoint stalls. Conversely,
      // a verified original receipt can complete without transaction polling.
      const discovery = discover({ hash }).catch(() => undefined);
      const direct = await client.getTransactionReceipt({ hash }).catch(() => undefined);
      if (direct) return result(direct);
      await discovery;
      if (original) {
        const height = await consumedBlock(client, original).catch(() => undefined);
        if (height !== undefined) {
          const tx = await transactionAt(client, original, height, chainId, true);
          if (!tx) {
            await onNetwork();
            return { originalHash: hash, status: 'cancelled' };
          }
          return result(await client.getTransactionReceipt({ hash: tx.hash }), tx);
        }
      }
      const reader = { ...client, uid: client.uid + ':allowances:' + owner.toLowerCase(), getTransaction: discover };
      const mined = await waitForTransactionReceipt(reader, { hash, timeout: remaining() });
      if (same(mined.transactionHash, hash)) return result(mined);
      if (!original || sponsor) throw Error('Missing replacement proof');
      const replacement = await transactionAt(client, original, mined.blockNumber, chainId);
      if (!replacement) throw Error('Missing replacement transaction');
      return result(mined, replacement);
    });
}
