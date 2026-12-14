import { useLayoutEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAccount, useConfig, usePublicClient, useWriteContract } from 'wagmi';
import { getAccount } from 'wagmi/actions';
import { useIntl } from 'react-intl';
import type { Address, Hash } from 'viem';
import { claimFor, submissionMode, UnsupportedWallet } from 'utils/allowanceEvidence';
import { observer, withinReadWindow } from 'utils/allowanceObservation';
import { dispatchError } from 'utils/snackbar';

type Submission = {
  identity: string;
  owner: Address;
  chainId: number;
  hash?: Hash;
  failed?: boolean;
  observe?: ReturnType<typeof observer>;
};

// Keep the observation on its original chain. A different draft must
// neither consume its success nor overwrite an unresolved mutation.
export function useAllowanceTransaction(scopeKey: string, chainId: number, inputSettled: boolean, eligible: boolean) {
  const account = useAccount();
  const config = useConfig();
  const intl = useIntl();
  const writer = useWriteContract();
  const [sent, setSent] = useState<Submission>();
  const signing = useRef<symbol | null>(null);
  const current =
    sent &&
    sent.identity === scopeKey &&
    sent.owner.toLowerCase() === account.address?.toLowerCase() &&
    account.chainId === sent.chainId &&
    inputSettled;
  const hash = sent?.hash;
  const client = usePublicClient({ chainId: sent?.chainId ?? chainId });
  useLayoutEffect(
    () => () => {
      signing.current = null;
    },
    [scopeKey, account.connector, account.address, chainId, account.chainId, inputSettled, eligible]
  );

  // The existing cache callback refreshes balances and allowances exactly
  // once for this query, even when a retry discovers the final receipt.
  const receipt = useQuery({
    queryKey: ['waitForTransactionReceipt', { chainId: sent?.chainId, hash, scopeKey: sent?.identity }],
    enabled: (query) => !!hash && query.state.data === undefined,
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    queryFn: async () => {
      if (!sent?.observe || !hash || !client) throw Error('Submission unavailable');
      return sent.observe(client, hash, account.connector);
    }
  });
  const data = receipt.data;
  const matched =
    !!hash && data?.originalHash === hash && (data.status === 'cancelled' || /^0x[0-9a-f]{64}$/i.test(data.transactionHash ?? ''));
  const success = !!(matched && data?.status === 'success');
  const definitive = !!(
    sent?.failed ||
    (matched && (data?.status === 'reverted' || data?.status === 'replaced' || data?.status === 'cancelled'))
  );
  const pending = !!sent && !definitive && !success;
  const confirmed = !!current && success;
  const failed = !!current && definitive;
  const txState = pending ? 'submitted' : failed ? 'error' : confirmed ? 'confirmed' : 'idle';
  const checkReceipt =
    pending && hash && !receipt.isFetching && (receipt.isError || receipt.isSuccess)
      ? async () => {
          await receipt.refetch({ cancelRefetch: false });
        }
      : undefined;

  async function writeContract(request: Parameters<typeof writer.writeContract>[0]) {
    if (!account.address || account.chainId !== chainId || !inputSettled || !eligible || signing.current || pending) return;
    const owner = account.address;
    const prompt = Symbol();
    signing.current = prompt;
    const submission = { identity: scopeKey, owner, chainId };
    setSent(submission);
    let requested = false;
    try {
      if (!client || client.chain.id !== chainId) throw Error('Submitting network unavailable');
      const claim = claimFor(request, owner);
      const mode = await withinReadWindow(client, 15_000, (reader) => submissionMode(reader, submission, account.connector));
      const latest = getAccount(config);
      if (
        signing.current !== prompt ||
        !latest.isConnected ||
        latest.address?.toLowerCase() !== owner.toLowerCase() ||
        latest.chainId !== chainId ||
        latest.connector !== account.connector
      )
        throw Error('Wallet changed');
      const observe = observer(submission, mode, claim);
      // The signature prompt is outside both read deadlines.
      requested = true;
      const id = await writer.writeContractAsync({ ...request, account: owner, chainId });
      setSent({ ...submission, observe, hash: id });
    } catch (error) {
      if (requested) setSent({ ...submission, failed: true });
      else {
        setSent(undefined);
        if (signing.current === prompt)
          dispatchError(
            intl.formatMessage({ id: error instanceof UnsupportedWallet ? 'common.walletUnsupported' : 'common.walletUnavailable' })
          );
      }
    } finally {
      if (signing.current === prompt) signing.current = null;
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
