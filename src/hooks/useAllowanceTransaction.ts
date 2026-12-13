import { useRef, useState } from 'react';
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import type { Hash } from 'viem';

type Submission = { identity: string; chainId: number; previous?: Hash };

// Observe on the network of the request. Only the exact form that sent it
// can display completion, even when another wallet is now connected.
export function useAllowanceTransaction(scopeKey: string, chainId: number, inputSettled: boolean) {
  const account = useAccount();
  const writer = useWriteContract();
  const [sent, setSent] = useState<Submission>();
  const signing = useRef(false);
  const current = sent && sent.identity === scopeKey && account.chainId === sent.chainId && inputSettled;
  const hash = sent && sent.previous !== writer.data ? writer.data : undefined;
  const receipt = useWaitForTransactionReceipt({ hash, chainId: sent?.chainId, query: { enabled: !!hash } });
  const confirmed = !!(
    current &&
    hash &&
    receipt.isSuccess &&
    receipt.data?.status === 'success' &&
    receipt.data.transactionHash.toLowerCase() === hash.toLowerCase()
  );
  const failed = !!(current && (writer.isError || (hash && (receipt.isError || (receipt.isSuccess && !confirmed)))));
  const pending = !!(current && (writer.isPending || (hash && !confirmed && !failed)));
  const txState = failed ? 'error' : confirmed ? 'confirmed' : pending ? 'submitted' : 'idle';

  function writeContract(request: Parameters<typeof writer.writeContract>[0]) {
    if (!account.address || account.chainId !== chainId || !inputSettled || signing.current || pending) return;
    const submission = { identity: scopeKey, chainId, previous: writer.data };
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
  return { writeContract, resetTx, txState, txHash: current && !failed ? hash : undefined, isTxConfirmed: confirmed };
}
