import { useSyncExternalStore } from 'react';
import { erc20Abi, isAddress, zeroAddress, type Address } from 'viem';
import { useAccount, useReadContract } from 'wagmi';

// Receipts change the token's allowance for every amount. Inactive
// queries can finish later, so only reads started in the new generation
// may become current. No permission or balance is cached here.
let generation = 0;
const listeners = new Set<() => void>();
const snapshot = () => generation;
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};

export function refreshAllowances() {
  generation += 1;
  for (const notify of listeners) notify();
  return generation;
}

interface AllowanceInput {
  owner?: string;
  token?: string;
  spender?: string;
  chainId?: number;
  input: string;
  settled: string;
  amount: bigint | null;
  required?: boolean;
}

const valid = (address?: string): address is Address => !!address && address !== zeroAddress && isAddress(address, { strict: false });

export function useAllowanceCheck({ owner, token, spender, chainId, input, settled, amount, required = true }: AllowanceInput) {
  const account = useAccount();
  const chain = chainId;
  const readGeneration = useSyncExternalStore(subscribe, snapshot, snapshot);
  const editing = input !== '' && input !== settled;
  const positive = !!input && !editing && amount !== null && amount > 0n;
  const payer = valid(owner) && account.address?.toLowerCase() === owner.toLowerCase();
  const context = payer && !!chain && account.chainId === chain;
  const enabled = required && positive && context && valid(token) && valid(spender);
  const scopeKey = [chain, owner, token, spender, amount].join(':');
  const query = useReadContract({
    abi: erc20Abi,
    address: valid(token) ? token : undefined,
    chainId: chain,
    functionName: 'allowance',
    args: valid(owner) && valid(spender) ? [owner, spender] : undefined,
    scopeKey: `allowance:${scopeKey}:${readGeneration}`,
    query: { enabled, staleTime: 0, placeholderData: undefined }
  });

  // A previous successful response can remain on the query during a failed refresh.
  const paused = query.fetchStatus === 'paused';
  const pending = enabled && !paused && Boolean(query.isFetching || query.isPending);
  const value = query.data;
  const current =
    enabled &&
    !pending &&
    !paused &&
    !query.isError &&
    query.isSuccess &&
    !query.isPlaceholderData &&
    typeof value === 'bigint' &&
    value >= 0n;
  const ready = required ? current : positive && context;

  return {
    ready,
    allowanceChecking: editing || pending,
    allowanceError: enabled && !pending && !current,
    isApproved: ready && (!required || (current && amount !== null && value >= amount)),
    allowanceValue: current ? value : undefined,
    refetchAllowance: refreshAllowances,
    readGeneration,
    scopeKey
  };
}
