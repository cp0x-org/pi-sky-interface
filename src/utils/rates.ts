export function perSecondRateToApy(rate: bigint): number {
  return Math.expm1(31_536_000 * Math.log1p(Number(rate - 10n ** 27n) / 1e27)) * 100;
}

export function farmEnded(periodFinish: bigint, nowSeconds: number): boolean {
  return periodFinish > 0n && nowSeconds >= periodFinish;
}

export function farmApr(
  rewardRate: bigint,
  totalSupply: bigint,
  periodFinish: bigint,
  nowSeconds: number,
  rewardPriceUsd: number | null
): number | null {
  if (rewardPriceUsd === null || totalSupply === 0n) return null;
  if (nowSeconds >= periodFinish) return 0;

  return (Number(rewardRate * 31_536_000n) / Number(totalSupply)) * rewardPriceUsd * 100;
}
