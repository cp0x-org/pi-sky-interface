const WEI_DECIMALS = 18;
const WEI_PER_TOKEN = 10n ** BigInt(WEI_DECIMALS);

export function percentOfWei(wei: bigint, percent: number): bigint {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new RangeError('Percent must be an integer from 0 to 100');
  }

  return (wei * BigInt(percent)) / 100n;
}

export function formatExactAmount(plain: string): string {
  const [whole, fraction = ''] = plain.split('.');
  const integer = (whole.replace(/^0+/, '') || '0').replace(/\B(?=(\d{3})+$)/g, '\u202f');
  const decimals = fraction.replace(/0+$/, '');

  return decimals ? `${integer}.${decimals}` : integer;
}

export function formatBalance(wei: bigint): string {
  const isNegative = wei < 0n;
  const magnitude = isNegative ? -wei : wei;
  const whole = magnitude / WEI_PER_TOKEN;
  const fraction = (magnitude % WEI_PER_TOKEN).toString().padStart(WEI_DECIMALS, '0');
  const [integer, decimals = ''] = formatExactAmount(`${whole}.${fraction}`).split('.');
  const amount = `${integer}.${decimals.padEnd(2, '0')}`;

  return isNegative ? `-${amount}` : amount;
}
