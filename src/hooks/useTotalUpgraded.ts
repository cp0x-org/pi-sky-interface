import { useState, useEffect } from 'react';
import { getSubgraphUrl } from '../wagmi-config';

interface TotalUpgradedResponse {
  data: {
    mkrTotal: {
      total: string;
    } | null;
    daiTotal: {
      total: string;
    } | null;
    skyTotal: {
      total: string;
    } | null;
  };
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
    extensions?: Record<string, any>;
  }>;
}

interface UseTotalUpgradedResult {
  mkrTotal: string | null;
  daiTotal: string | null;
  skyTotal: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useTotalUpgraded = (): UseTotalUpgradedResult => {
  const [mkrTotal, setMkrTotal] = useState<string | null>(null);
  const [daiTotal, setDaiTotal] = useState<string | null>(null);
  const [skyTotal, setSkyTotal] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTotalUpgraded = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const query = `
          {
            mkrTotal: Total_by_pk(id: "1-mkrUpgraded") {
              total
            }
            daiTotal: Total_by_pk(id: "1-daiUpgraded") {
              total
            }
            skyTotal: Total_by_pk(id: "1-skyUpgraded") {
              total
            }
          }
        `;

        // Add a timeout to prevent hanging if the GraphQL endpoint is slow
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

        try {
          const subgraphUrl = await getSubgraphUrl();
          const response = await fetch(subgraphUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query }),
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            throw new Error(`Error fetching total upgraded data: ${response.statusText}`);
          }

          const result: TotalUpgradedResponse = await response.json();

          if (result.errors) {
            throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
          }

          if (!result.data) {
            throw new Error('GraphQL response missing data');
          }

          setMkrTotal(result.data.mkrTotal?.total ?? null);
          setDaiTotal(result.data.daiTotal?.total ?? null);
          setSkyTotal(result.data.skyTotal?.total ?? null);

          console.log('MKR Total Upgraded:', result.data.mkrTotal?.total);
          console.log('DAI Total Upgraded:', result.data.daiTotal?.total);
        } catch (fetchError: any) {
          if (fetchError.name === 'AbortError') {
            throw new Error('GraphQL request timed out');
          }
          throw fetchError;
        }
      } catch (err) {
        console.error('Error fetching or processing total upgraded data:', err);
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTotalUpgraded();
  }, []);

  return {
    mkrTotal,
    daiTotal,
    skyTotal,
    isLoading,
    error
  };
};
