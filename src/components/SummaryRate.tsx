import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import DataCase from './DataCase';
import { FittedSummaryValue } from './SummaryRow';

export function SummaryRate({ label, rate }: { label: ReactNode; rate: number | null }) {
  return (
    <Box component="dl" sx={{ m: 0, mb: '16px', whiteSpace: 'nowrap' }}>
      <Typography component="dt" variant="overline" color="text.secondary">
        {typeof label === 'string' ? <DataCase text={label} /> : label}
      </Typography>
      <Box
        component="dd"
        sx={{
          m: 0,
          fontSize: 'var(--t-hero-size)',
          fontWeight: 'var(--t-hero-weight)',
          letterSpacing: 'var(--t-hero-tracking)',
          lineHeight: 'var(--t-hero-line)',
          fontVariantNumeric: 'tabular-nums'
        }}
      >
        <FittedSummaryValue value={rate === null ? '—' : `${rate.toFixed(2)}%`} />
      </Box>
    </Box>
  );
}
