import { useEffect, useReducer, useRef } from 'react';

const MAX_TIMEOUT_MS = 2_147_483_647;

export function useFarmPeriodTime(periodFinishes: readonly (bigint | undefined)[], onPeriodEnd: () => void): number {
  const [tick, refresh] = useReducer((count: number) => count + 1, 0);
  const nowSeconds = Math.floor(Date.now() / 1000);
  const previousTime = useRef(nowSeconds);

  let nextFinish: bigint | undefined;
  for (const finish of periodFinishes) {
    if (finish !== undefined && finish > nowSeconds && (nextFinish === undefined || finish < nextFinish)) {
      nextFinish = finish;
    }
  }

  useEffect(() => {
    if (nextFinish === undefined) return;

    const delay = Number(nextFinish) * 1000 - Date.now();
    const timer = window.setTimeout(refresh, Math.min(delay, MAX_TIMEOUT_MS));
    return () => window.clearTimeout(timer);
  }, [nextFinish, tick]);

  useEffect(() => {
    const previousSeconds = previousTime.current;
    previousTime.current = nowSeconds;
    if (periodFinishes.some((finish) => finish !== undefined && previousSeconds < finish && nowSeconds >= finish)) {
      onPeriodEnd();
    }
  }, [nowSeconds, onPeriodEnd, periodFinishes]);

  return nowSeconds;
}
