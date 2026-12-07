import { useReadContract } from 'wagmi';
import { stUsdsContractConfig } from 'config/abi/StUsds';
import { perSecondRateToApy } from 'utils/rates';
import { useConfigChainId } from './useConfigChainId';

export function useStUsdsRate(): number | null {
  const { config: skyConfig } = useConfigChainId();
  const { data: rate, isError, fetchStatus } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'str',
    query: { refetchInterval: 60_000 }
  });

  // Offline the refetch is paused and the old value stays without an error: a paused rate is unavailable.
  return rate === undefined || isError || fetchStatus === 'paused' ? null : perSecondRateToApy(rate);
}
