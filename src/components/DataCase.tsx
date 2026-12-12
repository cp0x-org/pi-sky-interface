import { splitDataCase } from 'utils/dataCase';

export default function DataCase({ text }: { text: string }) {
  return splitDataCase(text).map((part, index) =>
    part.keep ? (
      <span key={index} style={{ textTransform: 'none' }}>
        {part.text}
      </span>
    ) : (
      part.text
    )
  );
}
