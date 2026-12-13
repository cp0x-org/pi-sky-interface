import { useRef, useState } from 'react';
import { useAccount, useWaitForTransactionReceipt, useWriteContract, usePublicClient } from 'wagmi';
import type { Address, Hash, ReplacementReturnType } from 'viem';

type Substitution = { hash: Hash; blockHash: Hash; height: bigint; repriced: boolean };
type Submission = { identity: string; owner: Address; chainId: number; previous?: Hash; replacement?: Substitution; reverted?: Hash };
const same = (a: string | null | undefined, b: string | null | undefined) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

function replacementProof(event: ReplacementReturnType, original: Hash, owner: Address): Substitution | undefined {
  const { replacedTransaction: before, transaction: after, transactionReceipt: proof, reason } = event;
  if (
    !same(before.hash, original) ||
    !same(before.from, owner) ||
    !same(after.from, owner) ||
    !same(proof.from, owner) ||
    !Number.isSafeInteger(before.nonce) ||
    before.nonce < 0 ||
    before.nonce !== after.nonce ||
    !same(after.hash, proof.transactionHash) ||
    after.blockNumber !== proof.blockNumber ||
    !same(after.blockHash, proof.blockHash)
  )
    return;
  const identical =
    same(before.to, after.to) && same(before.input, after.input) && typeof before.value === 'bigint' && before.value === after.value;
  if (identical !== (reason === 'repriced')) return;
  return { hash: after.hash, blockHash: proof.blockHash, height: proof.blockNumber, repriced: identical };
}

// Keep the observation on its original chain. A different draft must
// neither consume its success nor overwrite an unresolved mutation.
export function useAllowanceTransaction(scopeKey: string, chainId: number, inputSettled: boolean) {
  const account = useAccount();
  const writer = useWriteContract();
  const [sent, setSent] = useState<Submission>();
  const signing = useRef(false);
  const current = sent && sent.identity === scopeKey && account.chainId === sent.chainId && inputSettled;
  const hash = sent && sent.previous !== writer.data ? writer.data : undefined;
  const client = usePublicClient({ chainId: sent?.chainId });
  const receipt = useWaitForTransactionReceipt({
    hash,
    chainId: sent?.chainId,
    timeout: 60_000,
    onReplaced: (event) => {
      if (!sent || !hash) return;
      const replacement = replacementProof(event, hash, sent.owner);
      if (replacement) setSent((previous) => (previous === sent ? { ...sent, replacement } : previous));
    },
    query: { enabled: !!hash && sent?.reverted !== hash, retry: false }
  });
  const data = receipt.data;
  const change = sent?.replacement;
  const matched =
    hash &&
    receipt.isSuccess &&
    data &&
    (change
      ? same(data.transactionHash, change.hash) && data.blockNumber === change.height && same(data.blockHash, change.blockHash)
      : same(data.transactionHash, hash));
  const success = !!(matched && data?.status === 'success' && (!change || change.repriced));
  const definitive =
    !!(matched && (data?.status === 'reverted' || (change && !change.repriced))) ||
    !!(hash && sent?.reverted === hash) ||
    (!hash && writer.isError);
  const pending = !!(sent && !definitive && !success && (writer.isPending || hash));
  const confirmed = !!(current && success);
  const failed = !!(current && definitive);
  const txState = pending ? 'submitted' : failed ? 'error' : confirmed ? 'confirmed' : 'idle';

  // wagmi also throws for a reverted receipt. Require the actual receipt
  // before treating that error as a failed transaction.
  async function check() {
    if (!hash || !sent || !pending || receipt.isFetching) return;
    if (client && client.chain.id === sent.chainId) {
      try {
        const result = await client.getTransactionReceipt({ hash: change?.hash ?? hash });
        if (
          result.status === 'reverted' &&
          same(result.transactionHash, change?.hash ?? hash) &&
          (!change || (result.blockNumber === change.height && same(result.blockHash, change.blockHash)))
        ) {
          setSent((previous) => (previous === sent ? { ...sent, reverted: hash } : previous));
          return;
        }
      } catch {
        // The original hash may have been superseded. Retry only the watcher.
      }
    }
    await receipt.refetch({ cancelRefetch: false });
  }
  const checkReceipt = pending && hash && !receipt.isFetching && (receipt.isError || receipt.isSuccess) ? check : undefined;
  function writeContract(request: Parameters<typeof writer.writeContract>[0]) {
    if (!account.address || account.chainId !== chainId || !inputSettled || signing.current || pending) return;
    const submission = { identity: scopeKey, owner: account.address, chainId, previous: writer.data };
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
  return { writeContract, resetTx, txState, txHash: pending || confirmed ? hash : undefined, isTxConfirmed: confirmed, checkReceipt };
}
