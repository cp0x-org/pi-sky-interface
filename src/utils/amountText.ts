export type AmountReading =
  | { kind: 'empty' }
  | { kind: 'amount'; amount: string; grouped: string }
  | { kind: 'ambiguous'; asDecimal: string; asInteger: string }
  | { kind: 'invalid'; tooLong?: boolean };

const MAX_TEXT = 80;
const MAX_RAW = 160;
const NARROW_SPACE = '\u202f';

/** Groups the integer part with a narrow no-break space: unambiguous under both decimal conventions, and read back by
 * readAmount to the same amount. */
export const groupAmount = (amount: string) => {
  const [int, frac] = amount.split('.');
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, NARROW_SPACE) + (frac === undefined ? '' : `.${frac}`);
};

export function mayBecomeAmbiguous(text: string): boolean {
  return /^[1-9][0-9]{0,2},[0-9]{0,2}$/.test(text.trim().replace(/[ \u00a0\u2009\u202f]/g, ''));
}

/** The whole text of the field read as one amount. "." is always the decimal point; a single "," is the decimal point
 * unless it could also be US grouping of an integer ("1,234": ambiguous); US grouping with two groups or a point is
 * grouping; spaces are ignored (a comma with spaces only as the final decimal). Over 80 characters other than spaces is
 * invalid. */
export function readAmount(text: string): AmountReading {
  // Raw size first: no amount needs more, and nothing larger is scanned.
  if (text.length > MAX_RAW) return { kind: 'invalid', tooLong: true };
  const trimmed = text.trim();
  // A comma next to spaces is only the decimal separator after the last space ("1 234,56"); "1,000 000" mixes two
  // groupings and is not read as anything.
  if (/[ \u00a0\u2009\u202f]/.test(trimmed) && trimmed.includes(',') && !/^[0-9 \u00a0\u2009\u202f]*,[0-9]*$/.test(trimmed)) return { kind: 'invalid' };
  // A space never marks a decimal in any convention, so every space (ours or the person's) is only grouping.
  const s = trimmed.replace(/[ \u00a0\u2009\u202f]/g, '');
  if (s.length > MAX_TEXT) return { kind: 'invalid', tooLong: true };
  if (s === '') return { kind: 'empty' };
  let plain: string | null = null;
  // "." is always the decimal point; a single comma followed by exactly three digits after a 1-3 digit integer reads as a
  // decimal or as US grouping.
  if (/^[1-9][0-9]{0,2},[0-9]{3}$/.test(s)) return { kind: 'ambiguous', asDecimal: s.replace(',', '.'), asInteger: s.replace(',', '') };
  if (/^[0-9]*\.?[0-9]*$/.test(s) && /[0-9]/.test(s)) plain = s;
  else if (/^[1-9][0-9]{0,2}(,[0-9]{3})+\.[0-9]*$/.test(s) || /^[1-9][0-9]{0,2}(,[0-9]{3}){2,}$/.test(s)) plain = s.replace(/,/g, '');
  else if (/^[0-9]*,[0-9]*$/.test(s) && /[0-9]/.test(s)) plain = s.replace(',', '.');
  if (plain === null) return { kind: 'invalid' };
  const [int, frac] = plain.split('.');
  if ((frac ?? '').length > 18) return { kind: 'invalid' };
  const amount = (int === '' ? '0' : int) + (frac === undefined ? '' : `.${frac}`);
  // The rendering comes from the canonical value (no leading zeros), so it always reads back to it.
  return { kind: 'amount', amount, grouped: groupAmount(amount.replace(/^0+(?=[0-9])/, '')) };
}
