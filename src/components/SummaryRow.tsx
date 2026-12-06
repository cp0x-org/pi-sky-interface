import { useLayoutEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import KeyValueRow from 'components/KeyValueRow';

export function FittedSummaryValue({ value }: { value: string }) {
  const valueRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const text = valueRef.current;
    const valueColumn = text?.parentElement;
    const row = valueColumn?.parentElement;
    if (!text || !valueColumn || !row) return;

    const fitValue = () => {
      // Measure at the default size so the value can grow again when there is room.
      text.style.fontSize = '';
      const naturalWidth = text.getBoundingClientRect().width;
      const availableWidth = valueColumn.getBoundingClientRect().width;
      if (availableWidth > 0 && naturalWidth > availableWidth) {
        text.style.fontSize = `${(availableWidth / naturalWidth) * 100}%`;
      }
    };

    fitValue();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fitValue);
    });
    observer.observe(row);
    document.fonts.addEventListener('loadingdone', fitValue);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.fonts.removeEventListener('loadingdone', fitValue);
    };
  }, [value]);

  return (
    <Box component="span" ref={valueRef} sx={{ display: 'inline-block' }}>
      {value}
    </Box>
  );
}

export function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <KeyValueRow
      label={label}
      sx={{
        '& > dt': { minWidth: 0, overflowWrap: 'anywhere' },
        '& > dd': { flexShrink: 0, maxWidth: '65%', whiteSpace: 'nowrap' }
      }}
    >
      <FittedSummaryValue value={value} />
    </KeyValueRow>
  );
}
