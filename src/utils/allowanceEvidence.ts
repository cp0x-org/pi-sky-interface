import {
  decodeEventLog,
  encodeFunctionData,
  parseAbiItem,
  toEventSelector,
  type Address,
  type Hash,
  type PublicClient,
  type Transaction,
  type TransactionReceipt
} from 'viem';
export type SafeIntent = { target: Address; amount: bigint } & ({ kind: 'approve'; spender: Address } | { kind: 'stake' | 'deposit' });
export class UnsupportedWallet extends Error {}
export type Mode = Awaited<ReturnType<typeof submissionMode>>;

// This viem release only accepts block numbers on its high-level code
// and contract readers. Never substitute "latest" for a canonical hash.
type Anchor = { blockHash: Hash; requireCanonical: true };
type ReadAtHash =
  | { method: 'eth_getCode' | 'eth_getTransactionCount'; params: [Address, Anchor] }
  | { method: 'eth_call'; params: [{ to: Address; data: Hash }, Anchor] };
const canonical = (client: PublicClient) => client as unknown as { request: (args: ReadAtHash) => Promise<unknown> };

// A delegated authorization can consume a direct submission's nonce
// without a transaction from the account. Require the entire transition
// to prove invalidation. Never attach the other actor's hash or nonce.
export async function nonceTaken(
  client: PublicClient,
  owner: Address,
  nonce: number,
  original: Hash,
  block: { number: bigint; hash: Hash; parentHash: Hash; transactions: Transaction[] }
) {
  if (block.number <= 0n || !hash(block.parentHash) || !hash(block.hash) || equal(block.parentHash, block.hash)) return false;
  const at = async (blockHash: Hash) => {
    const value = await canonical(client).request({
      method: 'eth_getTransactionCount',
      params: [owner, { blockHash, requireCanonical: true }]
    });
    if (typeof value !== 'string' || !/^0x[0-9a-f]+$/i.test(value)) throw Error('Invalid transaction count.');
    return BigInt(value);
  };
  const [before, after, count] = await Promise.all([
    at(block.parentHash),
    at(block.hash),
    client.getBlockTransactionCount({ blockHash: block.hash })
  ]);
  if (before > BigInt(nonce) || after <= BigInt(nonce) || count <= 0 || count !== block.transactions.length) return false;
  const ids = new Set<string>();
  return block.transactions.every((tx, index) => {
    if (
      !hash(tx.hash) ||
      equal(tx.hash, original) ||
      ids.has(tx.hash.toLowerCase()) ||
      tx.transactionIndex !== index ||
      tx.blockNumber !== block.number ||
      !equal(tx.blockHash, block.hash) ||
      !/^0x[0-9a-f]{40}$/i.test(tx.from) ||
      !Number.isSafeInteger(tx.nonce) ||
      tx.nonce < 0 ||
      (equal(tx.from, owner) && tx.nonce === nonce)
    )
      return false;
    ids.add(tx.hash.toLowerCase());
    return true;
  });
}

export type Connector = { id: string; type: string; getProvider: () => Promise<unknown> };
type Provider = { request: (request: { method: string; params?: unknown[] }) => Promise<unknown> };
export type Wallet = { chainId: number; owner: Address };
const equal = (a: unknown, b: string) => typeof a === 'string' && a.toLowerCase() === b.toLowerCase();
const hash = (value: unknown): value is Hash => typeof value === 'string' && /^0x[0-9a-f]{64}$/i.test(value) && !/^0x0+$/.test(value);
const onChain = (value: unknown, chain: number) =>
  typeof value === 'string' && /^0x[0-9a-f]+$/i.test(value) && BigInt(value) === BigInt(chain);

async function connectedSafe(connector: Connector | undefined, scope: Wallet) {
  if (connector?.id !== 'safe' || connector.type !== 'safe') throw Error('Reconnect the original Safe to check this operation.');
  const provider = (await connector.getProvider()) as Provider;
  const [accounts, chain] = await Promise.all([provider.request({ method: 'eth_accounts' }), provider.request({ method: 'eth_chainId' })]);
  if (!onChain(chain, scope.chainId) || !Array.isArray(accounts) || accounts.length !== 1 || !equal(accounts[0], scope.owner))
    throw Error('Connected Safe or network changed.');
  return provider;
}

// Bound wallet reads only. A signature request must never be retried by a timer.
async function readWithTimeout<T>(read: () => Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(Error('Safe status unavailable.')), 15_000);
    });
    return await Promise.race([read(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export async function submissionMode(client: PublicClient, scope: Wallet, connector?: Connector) {
  if ((await client.getChainId()) !== scope.chainId) throw Error('RPC network mismatch.');
  const code = await client.request({ method: 'eth_getCode', params: [scope.owner, 'latest'] });
  if (typeof code !== 'string' || !/^0x(?:[0-9a-f]{2})*$/i.test(code)) throw Error('Cannot verify the connected account.');
  if (connector?.id === 'safe' || connector?.type === 'safe') {
    await readWithTimeout(() => connectedSafe(connector, scope));
    if (code === '0x') throw Error('Safe is not deployed on this network.');
    return 'safe' as const;
  }
  if (code !== '0x' && !/^0xef0100[0-9a-f]{40}$/i.test(code)) throw new UnsupportedWallet('Unsupported contract wallet.');
  return code === '0x' ? ('direct' as const) : ('delegated' as const);
}

const success = toEventSelector('ExecutionSuccess(bytes32,uint256)');
const failure = toEventSelector('ExecutionFailure(bytes32,uint256)');

type EventRow = Pick<TransactionReceipt['logs'][number], 'address' | 'topics' | 'data'>;

function safeEvent(row: EventRow, owner: Address) {
  if (!equal(row.address, owner) || (row.topics[0] !== success && row.topics[0] !== failure)) return;
  // Safe 1.3 kept the hash in data. The later event indexes it.
  const id =
    row.topics.length === 2 && row.data.length === 66
      ? row.topics[1]
      : row.topics.length === 1 && row.data.length === 130
        ? row.data.slice(0, 66)
        : undefined;
  if (!hash(id) || !/^0x[0-9a-f]+$/i.test(row.data)) throw Error('Invalid Safe event.');
  return { id, ok: row.topics[0] === success };
}

function executionStatus(receipt: TransactionReceipt, binding: Wallet, id: Hash, claim: SafeIntent) {
  const { owner } = binding;
  let start = 0;
  let match: { ok: boolean; logs: TransactionReceipt['logs'] } | undefined;
  for (const [index, row] of receipt.logs.entries()) {
    const event = safeEvent(row, owner);
    if (!event) continue;
    if (equal(event.id, id)) {
      if (match) throw Error('Ambiguous Safe execution.');
      match = { ok: event.ok, logs: receipt.logs.slice(start, index) };
    }
    start = index + 1;
  }
  if (!match || receipt.logs.slice(start).some((row) => productEvent(row, binding, claim)))
    throw Error('Missing or ambiguous Safe execution.');
  return match;
}

// Only the connected Safe frame can supply the cancelled request. Check its
// nonce against the operation hash, then independently prove consumption.
const safeAbi = [
  parseAbiItem('function nonce() view returns (uint256)'),
  parseAbiItem(
    'function getTransactionHash(address,uint256,bytes,uint8,uint256,uint256,uint256,address,address,uint256) view returns (bytes32)'
  )
];
let sdk: import('@safe-global/safe-apps-sdk').default | undefined;
async function cancellation(client: PublicClient, scope: Wallet, id: Hash) {
  const details = await readWithTimeout(async () => {
    const { default: SafeAppsSDK } = await import('@safe-global/safe-apps-sdk');
    sdk ??= new SafeAppsSDK();
    return sdk.txs.getBySafeTxHash(id);
  });
  const info = details.detailedExecutionInfo;
  const call = details.txData;
  if (
    details.txStatus !== 'CANCELLED' ||
    details.txHash ||
    !equal(details.safeAddress, scope.owner) ||
    !call ||
    info?.type !== 'MULTISIG' ||
    !equal(info.safeTxHash, id) ||
    !Number.isSafeInteger(info.nonce) ||
    info.nonce < 0
  )
    throw Error('Missing cancelled Safe request.');
  const address = scope.owner;
  const nonce = BigInt(info.nonce);
  const original = await readWithTimeout(() =>
    client.readContract({
      address,
      abi: safeAbi,
      functionName: 'getTransactionHash',
      args: [
        call.to.value as Address,
        BigInt(call.value ?? 0),
        (call.hexData ?? '0x') as Hash,
        call.operation,
        BigInt(info.safeTxGas),
        BigInt(info.baseGas),
        BigInt(info.gasPrice),
        info.gasToken as Address,
        info.refundReceiver.value as Address,
        nonce
      ]
    })
  );
  if (!equal(original, id)) throw Error('Unverified Safe nonce.');
  const count = (blockNumber: bigint) =>
    readWithTimeout(() => client.readContract({ address, abi: safeAbi, functionName: 'nonce', blockNumber }));
  const at = await nonceBlock(await readWithTimeout(() => client.getBlockNumber()), async (height) => (await count(height)) > nonce);
  if (!at || at < 1n) throw Error('Safe nonce not consumed.');
  const block = await readWithTimeout(() => client.getBlock({ blockNumber: at, includeTransactions: true }));
  if (block.number !== at || !hash(block.hash) || !hash(block.parentHash) || equal(block.parentHash, block.hash))
    throw Error('Unverified cancellation block.');
  const atHash = async (blockHash: Hash) => {
    const result = await canonical(client).request({
      method: 'eth_call',
      params: [
        { to: address, data: encodeFunctionData({ abi: safeAbi, functionName: 'nonce' }) },
        { blockHash, requireCanonical: true }
      ]
    });
    if (typeof result !== 'string' || !/^0x[0-9a-f]{64}$/i.test(result)) throw Error('Invalid canonical nonce.');
    return BigInt(result);
  };
  const [before, after] = await Promise.all([atHash(block.parentHash), atHash(block.hash)]);
  if (before > nonce || after <= nonce) throw Error('Missing Safe nonce transition.');
  const logs = await readWithTimeout(() => client.getLogs({ address, blockHash: block.hash }));
  orderedEvents(logs);
  const ids = new Set<string>();
  for (const row of logs) {
    const event = safeEvent(row, address);
    if (!event) continue;
    if (
      row.removed ||
      row.blockNumber !== at ||
      !equal(row.blockHash, block.hash) ||
      !block.transactions.some((tx) => tx.hash === row.transactionHash && tx.blockNumber === at && tx.blockHash === block.hash) ||
      equal(event.id, id) ||
      ids.has(event.id.toLowerCase())
    )
      throw Error('Conflicting cancellation evidence.');
    ids.add(event.id.toLowerCase());
  }
  if (BigInt(ids.size) !== after - before || (await readWithTimeout(() => client.getChainId())) !== scope.chainId)
    throw Error('Incomplete Safe nonce evidence.');
  return { safeHash: id, status: 'cancelled' as const };
}

export async function nonceBlock(tip: bigint, consumed: (height: bigint) => Promise<boolean>, hint = 0n) {
  if (tip < 0n || !(await consumed(tip))) return;
  let high = tip;
  let low = 0n;
  for (let distance = 1n; high > 0n; distance *= 2n) {
    let probe = distance < tip ? tip - distance : 0n;
    if (probe < hint && hint < high) probe = hint;
    // A pruned probe is only a lower bound on readable history. The
    // caller must still verify a transaction or a nonce transition.
    if (!(await consumed(probe).catch(() => false))) {
      low = probe + 1n;
      break;
    }
    high = probe;
  }
  while (low < high) {
    const mid = (low + high) / 2n;
    if (await consumed(mid).catch(() => false)) high = mid;
    else low = mid + 1n;
  }
  return low;
}

function orderedEvents(logs: TransactionReceipt['logs'], complete = false) {
  let previous = -1;
  for (const row of logs) {
    if (!Number.isSafeInteger(row.logIndex) || row.logIndex <= previous || (complete && previous >= 0 && row.logIndex !== previous + 1))
      throw Error('Conflicting log order.');
    previous = row.logIndex;
  }
}

const approval = parseAbiItem('event Approval(address indexed owner,address indexed spender,uint256 value)');
const deposit = parseAbiItem('event Deposit(address indexed sender,address indexed receiver,uint256 assets,uint256 shares)');
const staked = parseAbiItem('event Staked(address indexed user,uint256 amount)');

export function claimFor(request: { address: Address; functionName: string; args?: readonly unknown[] }, owner: Address): SafeIntent {
  const [first, second] = request.args ?? [];
  const action = request.functionName;
  const amount = action === 'approve' ? second : first;
  if (!/^0x[0-9a-f]{40}$/i.test(request.address) || typeof amount !== 'bigint' || amount <= 0n) throw Error('Invalid transaction inputs.');
  if (action === 'approve' && typeof first === 'string' && /^0x[0-9a-f]{40}$/i.test(first))
    return { kind: action, target: request.address, spender: first as Address, amount };
  if (action === 'deposit' && equal(second, owner)) return { kind: action, target: request.address, amount };
  if (action === 'stake') return { kind: action, target: request.address, amount };
  throw Error('Unknown allowance action.');
}

function productEvent(row: EventRow, { owner }: Wallet, claim: SafeIntent) {
  if (!equal(row.address, claim.target)) return false;
  if (claim.kind === 'approve') {
    if (row.topics[0] !== toEventSelector(approval)) return false;
    const { args } = decodeEventLog({ abi: [approval], topics: row.topics, data: row.data, strict: true });
    if (!equal(args.owner, owner) || !equal(args.spender, claim.spender)) return false;
    if (args.value !== claim.amount) throw Error('Conflicting approval.');
  } else if (claim.kind === 'deposit') {
    if (row.topics[0] !== toEventSelector(deposit)) return false;
    const { args } = decodeEventLog({ abi: [deposit], topics: row.topics, data: row.data, strict: true });
    if (!equal(args.sender, owner) || !equal(args.receiver, owner)) return false;
    if (args.assets !== claim.amount || args.shares <= 0n) throw Error('Conflicting deposit.');
  } else {
    if (row.topics[0] !== toEventSelector(staked)) return false;
    const { args } = decodeEventLog({ abi: [staked], topics: row.topics, data: row.data, strict: true });
    if (!equal(args.user, owner)) return false;
    if (args.amount !== claim.amount) throw Error('Conflicting stake.');
  }
  return true;
}

export function exactlyOne(logs: TransactionReceipt['logs'], binding: Wallet, claim: SafeIntent) {
  return logs.filter((row) => productEvent(row, binding, claim)).length === 1;
}

export function verifyLogIdentity(receipt: TransactionReceipt) {
  if (!Array.isArray(receipt.logs)) throw Error('Missing receipt logs.');
  orderedEvents(receipt.logs, true);
  for (const row of receipt.logs) {
    if (
      row.removed ||
      !equal(row.transactionHash, receipt.transactionHash) ||
      row.blockNumber !== receipt.blockNumber ||
      !equal(row.blockHash, receipt.blockHash)
    )
      throw Error('Conflicting event identity.');
  }
}

export async function verifyReceipt(client: PublicClient, receipt: TransactionReceipt, chainId: number) {
  if (!hash(receipt.blockHash) || !hash(receipt.transactionHash) || typeof receipt.blockNumber !== 'bigint' || receipt.blockNumber < 0n)
    throw Error('Missing mined block.');
  const block = await client.getBlock({ blockNumber: receipt.blockNumber, includeTransactions: true });
  const rows = block.transactions.filter((tx) => equal(tx.hash, receipt.transactionHash));
  const tx = rows[0];
  if (
    block.number !== receipt.blockNumber ||
    !equal(block.hash, receipt.blockHash) ||
    rows.length !== 1 ||
    !equal(tx.from, receipt.from) ||
    !/^0x[0-9a-f]{40}$/i.test(tx.from) ||
    !tx.to ||
    !equal(receipt.to, tx.to) ||
    !equal(tx.blockHash, receipt.blockHash) ||
    tx.blockNumber !== receipt.blockNumber ||
    (await client.getChainId()) !== chainId
  )
    throw Error('Conflicting mined transaction.');
  verifyLogIdentity(receipt);
  return tx;
}

export async function verifySponsored(client: PublicClient, binding: Wallet, claim: SafeIntent, receipt: TransactionReceipt) {
  const tx = await verifyReceipt(client, receipt, binding.chainId);
  const code = await canonical(client).request({
    method: 'eth_getCode',
    params: [binding.owner, { blockHash: receipt.blockHash, requireCanonical: true }]
  });
  if (typeof code !== 'string' || !/^0xef0100[0-9a-f]{40}$/i.test(code)) throw Error('Missing delegation at execution.');
  if (receipt.status === 'success' ? !exactlyOne(receipt.logs, binding, claim) : receipt.logs.length > 0)
    throw Error('Unverified sponsored call.');
  return tx;
}

type Status = {
  id?: unknown;
  chainId?: unknown;
  status?: unknown;
  receipts?: {
    transactionHash?: unknown;
    blockHash?: unknown;
    blockNumber?: unknown;
    status?: unknown;
  }[];
};

export async function readSafeExecution(
  client: PublicClient,
  connector: Connector | undefined,
  binding: Wallet & { safe: SafeIntent },
  id: Hash
) {
  const { safe, chainId } = binding;
  if (!safe || (await readWithTimeout(() => client.getChainId())) !== chainId) throw Error('Safe intent or network unavailable.');
  const provider = await readWithTimeout(() => connectedSafe(connector, binding));
  // The provider rewrites the hash in eth_getTransactionReceipt. Ask for
  // the execution candidate and independently read its public receipt.
  const result = (await readWithTimeout(() => provider.request({ method: 'wallet_getCallsStatus', params: [id] }))) as Status;
  if (!equal(result?.id, id) || !onChain(result.chainId, chainId)) throw Error('Conflicting Safe response.');
  if (result.status === 100 && result.receipts === undefined) return { safeHash: id, status: 'queued' as const };
  if (result.status === 400 && !result.receipts?.length) return cancellation(client, binding, id);
  if ((result.status !== 200 && result.status !== 500) || !Array.isArray(result.receipts) || result.receipts.length !== 1) {
    throw Error('Safe execution is not yet verified.');
  }
  const proof = result.receipts[0];
  if (
    !hash(proof.transactionHash) ||
    equal(proof.transactionHash, id) ||
    !hash(proof.blockHash) ||
    typeof proof.blockNumber !== 'string' ||
    !/^0x[0-9a-f]+$/i.test(proof.blockNumber)
  )
    throw Error('Incomplete execution reference.');
  const receipt = await readWithTimeout(() => client.getTransactionReceipt({ hash: proof.transactionHash as Hash }));
  if (
    receipt.status !== 'success' ||
    !equal(receipt.transactionHash, proof.transactionHash) ||
    !equal(receipt.blockHash, proof.blockHash) ||
    receipt.blockNumber !== BigInt(proof.blockNumber)
  ) {
    throw Error('Inconsistent Safe execution receipt.');
  }
  await verifyReceipt(client, receipt, chainId);
  const { ok, logs } = executionStatus(receipt, binding, id, safe);
  if (result.status !== (ok ? 200 : 500) || proof.status !== (ok ? '0x1' : '0x0')) throw Error('Conflicting Safe status.');
  if (ok ? !exactlyOne(logs, binding, safe) : logs.some((row) => productEvent(row, binding, safe)))
    throw Error('Matching application event unavailable.');
  return { safeHash: id, transactionHash: receipt.transactionHash, status: ok ? ('success' as const) : ('reverted' as const) };
}
