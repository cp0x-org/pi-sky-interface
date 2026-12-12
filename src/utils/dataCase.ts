type DataCasePart = { text: string; keep: boolean };

export function splitDataCase(text: string): DataCasePart[] {
  // The capture places mixed-case words at odd indexes.
  return text
    .split(/(\b[a-z][a-z0-9]*[A-Z][a-zA-Z0-9]*\b)/)
    .map((part, index) => ({ text: part, keep: index % 2 === 1 }))
    .filter((part) => part.text !== '');
}
