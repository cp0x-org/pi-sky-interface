const WEI_DECIMALS = 18;

export function bigintToInputAmount(wei: bigint, maxDecimals: number): string {
  const magnitude = wei < 0n ? -wei : wei;
  const digits = magnitude.toString().padStart(WEI_DECIMALS + 1, '0');
  const whole = digits.slice(0, -WEI_DECIMALS);
  const fraction = digits.slice(-WEI_DECIMALS).slice(0, Math.max(0, maxDecimals)).replace(/0+$/, '');
  const amount = fraction ? `${whole}.${fraction}` : whole;

  return wei < 0n && amount !== '0' ? `-${amount}` : amount;
}
