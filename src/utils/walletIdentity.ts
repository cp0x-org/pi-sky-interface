import type { TransactionReceipt } from 'viem';

export const sameHash = (a: unknown, b: unknown) =>
  typeof a === 'string' && typeof b === 'string' && /^0x[0-9a-f]{64}$/i.test(a) && a.toLowerCase() === b.toLowerCase();

// Some legacy transactions omit a chain ID. An explicit contradiction
// must never provide the proof used by a later observation.
export function checkChain(expected: number, ...values: unknown[]) {
  for (const value of values) {
    if (value && typeof value === 'object' && 'chainId' in value && value.chainId != null && value.chainId !== expected)
      throw Error('Conflicting transaction chain.');
  }
}

export function checkPosition(...values: unknown[]) {
  let position: number | undefined;
  for (const value of values) {
    if (!value || typeof value !== 'object' || !('transactionIndex' in value) || value.transactionIndex == null) continue;
    const index = value.transactionIndex;
    if (typeof index !== 'number' || !Number.isSafeInteger(index) || index < 0 || (position !== undefined && index !== position))
      throw Error('Conflicting transaction position.');
    position = index;
  }
  return position;
}

export function orderedEvents(logs: TransactionReceipt['logs'], complete = false) {
  let previous = -1;
  for (const row of logs) {
    if (!Number.isSafeInteger(row.logIndex) || row.logIndex <= previous || (complete && previous >= 0 && row.logIndex !== previous + 1))
      throw Error('Conflicting log order.');
    previous = row.logIndex;
  }
}

type ReceiptLocation = Pick<TransactionReceipt, 'blockHash' | 'blockNumber' | 'transactionHash' | 'logs'>;
export function verifyLogIdentity(receipt: ReceiptLocation, transaction?: unknown) {
  if (!Array.isArray(receipt.logs)) throw Error('Missing receipt logs.');
  orderedEvents(receipt.logs, true);
  let position = checkPosition(receipt, transaction);
  for (const row of receipt.logs) {
    position = checkPosition({ transactionIndex: position }, row);
    if (
      row.removed ||
      !sameHash(row.transactionHash, receipt.transactionHash) ||
      row.blockNumber !== receipt.blockNumber ||
      !sameHash(row.blockHash, receipt.blockHash)
    )
      throw Error('Conflicting event identity.');
  }
}

function smartMode(value: unknown) {
  if (!value || typeof value !== 'object') return false;
  return (
    ('isSmartWallet' in value && value.isSmartWallet === true) ||
    ('isSmartAccount' in value && value.isSmartAccount === true) ||
    ('type' in value && (value.type === 'smartWallet' || value.type === 'smartAccount'))
  );
}

// Empty code alone cannot tell an EOA from an undeployed account.
// Only use positive wallet signals. In Coinbase SDK 4 the same connector
// can expose either signer. Inspect method names only, never session data.
export async function counterfactual(connector?: { getProvider: () => Promise<unknown> }) {
  if (smartMode(connector)) return true;
  if (typeof connector?.getProvider !== 'function') return false;
  const provider = await connector.getProvider();
  if (smartMode(provider)) return true;
  if (!provider || typeof provider !== 'object' || !('isCoinbaseWallet' in provider) || !provider.isCoinbaseWallet) return false;
  const signer: unknown = Object.getOwnPropertyDescriptor(provider, 'signer')?.value;
  return !!signer && typeof signer === 'object' && 'createRequestMessage' in signer && 'decryptResponseMessage' in signer;
}
