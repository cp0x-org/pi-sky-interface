import { useQuery } from '@tanstack/react-query';

const SPK_ADDRESS = '0xc20059e0317DE91738d13af027DfC4a50781b066';
const PRICE_URL = `https://api.coingecko.com/api/v3/simple/token_price/ethereum?contract_addresses=${SPK_ADDRESS}&vs_currencies=usd`;
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function useSpkPriceUsd(): number | null {
  const { data, fetchStatus } = useQuery({
    queryKey: ['spk-price-usd'],
    staleTime: REFRESH_INTERVAL_MS,
    refetchInterval: REFRESH_INTERVAL_MS,
    queryFn: async ({ signal }) => {
      try {
        const response = await fetch(PRICE_URL, { signal });
        if (!response.ok) return null;

        const prices = await response.json();
        const price: unknown = prices?.[SPK_ADDRESS.toLowerCase()]?.usd;
        return typeof price === 'number' && Number.isFinite(price) ? price : null;
      } catch {
        return null;
      }
    }
  });

  return fetchStatus === 'paused' ? null : (data ?? null);
}
