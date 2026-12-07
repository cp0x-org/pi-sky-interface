import { useReadContract } from 'wagmi';
import { savingsUsdsContractConfig } from 'config/abi/SavingsUsds';
import { perSecondRateToApy } from 'utils/rates';
import { useConfigChainId } from './useConfigChainId';

export function useSavingsRate(): number | null {
  const { config: skyConfig } = useConfigChainId();
  const { data: rate, isError, fetchStatus } = useReadContract({
    ...savingsUsdsContractConfig,
    address: skyConfig.contracts.SavingsUSDS,
    functionName: 'ssr',
    query: { refetchInterval: 60_000 }
  });

  // Offline the refetch is paused and the old value stays without an error: a paused rate is unavailable.
  return rate === undefined || isError || fetchStatus === 'paused' ? null : perSecondRateToApy(rate);
}
