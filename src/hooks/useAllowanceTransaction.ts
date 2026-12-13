import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAccount, useWriteContract, usePublicClient } from 'wagmi';
import { waitForTransactionReceipt } from 'viem/actions';
import type { Address, Hash, PublicClient, Transaction, TransactionReceipt } from 'viem';

type Submission = { identity: string; owner: Address; chainId: number; previous?: Hash; observe: ReturnType<typeof observer> };
const same = (a: string | null | undefined, b: string | null | undefined) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
const validHash = (value: unknown): value is Hash => typeof value === 'string' && /^0x[0-9a-f]{64}$/i.test(value) && !/^0x0+$/i.test(value);

function sameCall(before: Transaction, after: Transaction) {
  return same(before.to, after.to) && same(before.input, after.input) && typeof before.value === 'bigint' && before.value === after.value;
}

const validDestination = (to: unknown) => typeof to === 'string' && /^0x[0-9a-f]{40}$/i.test(to);

function validate(tx: Transaction, receipt: TransactionReceipt) {
  if (
    !validHash(tx.hash) ||
    (tx.to !== null && !validDestination(tx.to)) ||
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

// Search back from the tip. A gap may span many blocks and the RPC
// may no longer serve the original transaction by hash.
async function consumedBlock(client: PublicClient, before: Transaction) {
  const tip = await client.getBlockNumber({ cacheTime: 0 });
  const consumed = async (blockNumber: bigint) => {
    const count = await client.getTransactionCount({ address: before.from, blockNumber });
    if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid account nonce');
    return count > before.nonce;
  };
  if (!(await consumed(tip))) return;
  let high = tip,
    low = 0n;
  for (let distance = 1n; high > 0n; distance *= 2n) {
    const at = distance < tip ? tip - distance : 0n;
    if (!(await consumed(at).catch(() => false))) {
      low = at + 1n;
      break;
    }
    high = at;
  }
  while (low < high) {
    const mid = (low + high) / 2n;
    if (await consumed(mid).catch(() => false)) high = mid;
    else low = mid + 1n;
  }
  return high;
}

async function transactionAt(client: PublicClient, before: Transaction, height: bigint) {
  const block = await client.getBlock({ blockNumber: height, includeTransactions: true });
  const matches = block.transactions.filter((tx) => same(tx.from, before.from) && tx.nonce === before.nonce);
  const tx = matches[0];
  if (
    matches.length !== 1 ||
    block.number !== height ||
    tx.blockNumber !== height ||
    !same(tx.blockHash, block.hash) ||
    !validHash(tx.hash)
  )
    throw Error('No unique transaction for the submitted nonce');
  return tx;
}

// Only this submission owns the original call. Cache it at the instant
// viem discovers it, including on a delayed retry inside the watcher.
function observer(owner: Address, chainId: number) {
  let original: Transaction | undefined;
  return async (client: PublicClient, hash: Hash) => {
    const onNetwork = async () => {
      if (client.chain?.id !== chainId || (await client.getChainId()) !== chainId) throw Error('Original network unavailable');
    };
    await onNetwork();
    if (!validHash(hash) || (original && !same(original.hash, hash))) throw Error('Unexpected submission hash');
    const result = async (receipt: TransactionReceipt, tx?: Transaction) => {
      if (
        !same(receipt.from, owner) ||
        !validHash(receipt.transactionHash) ||
        !validHash(receipt.blockHash) ||
        typeof receipt.blockNumber !== 'bigint' ||
        receipt.blockNumber < 0n ||
        (receipt.status !== 'success' && receipt.status !== 'reverted')
      )
        throw Error('Invalid transaction receipt');
      const replaced = !same(receipt.transactionHash, hash);
      if (replaced && (!tx || !original)) throw Error('Unbound replacement');
      if (tx) validate(tx, receipt);
      await onNetwork();
      return {
        originalHash: hash,
        transactionHash: receipt.transactionHash,
        status: replaced && tx && original && !sameCall(original, tx) ? ('replaced' as const) : receipt.status
      };
    };

    const direct = await client.getTransactionReceipt({ hash }).catch(() => undefined);
    if (direct) return result(direct);
    if (original) {
      const height = await consumedBlock(client, original).catch(() => undefined);
      if (height !== undefined) {
        const tx = await transactionAt(client, original, height);
        return result(await client.getTransactionReceipt({ hash: tx.hash }), tx);
      }
    }
    const reader = {
      ...client,
      uid: client.uid + ':allowances:' + owner.toLowerCase(),
      getTransaction: async ({ hash: asked }: { hash: Hash }) => {
        if (!same(hash, asked)) throw Error('Unexpected transaction lookup');
        if (original) return original;
        const tx = await client.getTransaction({ hash });
        if (
          !same(tx.hash, hash) ||
          !same(tx.from, owner) ||
          !Number.isSafeInteger(tx.nonce) ||
          tx.nonce < 0 ||
          !validDestination(tx.to) ||
          typeof tx.value !== 'bigint' ||
          tx.value < 0n ||
          !/^0x([a-f0-9]{2})*$/i.test(tx.input)
        )
          throw Error('Missing original transaction evidence');
        original = tx;
        return tx;
      }
    };
    // A provider can return this transaction even when its block
    // subscription is down. Preserve evidence before waiting for a block.
    if (!original) await reader.getTransaction({ hash }).catch(() => undefined);
    const mined = await waitForTransactionReceipt(reader, { hash, timeout: 60_000 });
    if (same(mined.transactionHash, hash)) return result(mined);
    if (!original) throw Error('Missing replacement proof');
    return result(mined, await transactionAt(client, original, mined.blockNumber));
  };
}

// Keep the observation on its original chain. A different draft must
// neither consume its success nor overwrite an unresolved mutation.
export function useAllowanceTransaction(scopeKey: string, chainId: number, inputSettled: boolean) {
  const account = useAccount();
  const writer = useWriteContract();
  const [sent, setSent] = useState<Submission>();
  const signing = useRef(false);
  const current =
    sent && sent.identity === scopeKey && same(sent.owner, account.address) && account.chainId === sent.chainId && inputSettled;
  const hash = sent && sent.previous !== writer.data ? writer.data : undefined;
  const client = usePublicClient({ chainId: sent?.chainId });
  // Keep the application receipt key so a successful manual lookup and
  // the normal watcher share one allowance and balance refresh.
  const receipt = useQuery({
    queryKey: ['waitForTransactionReceipt', { chainId: sent?.chainId, hash, scopeKey: sent?.identity }],
    enabled: (query) => !!hash && query.state.data === undefined,
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    queryFn: async () => {
      if (!sent || !hash || !client) throw Error('Submission unavailable');
      return sent.observe(client, hash);
    }
  });
  const data = receipt.data;
  const matched = !!hash && !!data && same(data.originalHash, hash) && validHash(data.transactionHash);
  const success = !!(matched && data?.status === 'success');
  const definitive = !!(matched && (data?.status === 'reverted' || data?.status === 'replaced')) || (!hash && writer.isError);
  const pending = !!(sent && !definitive && !success && (writer.isPending || hash));
  const confirmed = !!(current && success);
  const failed = !!(current && definitive);
  const txState = pending ? 'submitted' : failed ? 'error' : confirmed ? 'confirmed' : 'idle';

  async function check() {
    if (hash && pending && !receipt.isFetching) await receipt.refetch({ cancelRefetch: false });
  }
  const checkReceipt = pending && hash && !receipt.isFetching && (receipt.isError || receipt.isSuccess) ? check : undefined;
  function writeContract(request: Parameters<typeof writer.writeContract>[0]) {
    if (!account.address || account.chainId !== chainId || !inputSettled || signing.current || pending) return;
    const submission = {
      identity: scopeKey,
      owner: account.address,
      chainId,
      previous: writer.data,
      observe: observer(account.address, chainId)
    };
    signing.current = true;
    setSent(submission);
    try {
      writer.writeContract(
        { ...request, account: account.address, chainId },
        {
          onSettled: () => {
            signing.current = false;
          }
        }
      );
    } catch (error) {
      signing.current = false;
      throw error;
    }
  }
  function resetTx() {
    if (failed) {
      setSent(undefined);
      writer.reset();
    }
  }
  return {
    writeContract,
    resetTx,
    txState,
    txHash: pending ? hash : confirmed ? data?.transactionHash : undefined,
    isTxConfirmed: confirmed,
    checkReceipt
  };
}
