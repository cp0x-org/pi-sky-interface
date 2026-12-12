import { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { SxProps, Theme } from '@mui/material/styles';
import DataCase from './DataCase';

interface KeyValueRowProps {
  label: ReactNode;
  children: ReactNode;
  /** Add space after the row (default true). */
  divider?: boolean;
  sx?: SxProps<Theme>;
}

/**
 * A label/value pair rendered as a description-list entry so screen readers and
 * AI agents can programmatically associate the term with its value.
 */
export const KeyValueRow: FC<KeyValueRowProps> = ({ label, children, divider = true, sx }) => {
  return (
    <Box
      component="dl"
      sx={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
        m: 0,
        pb: divider ? 1 : 0,
        ...sx
      }}
    >
      <Typography component="dt" color="text.secondary" variant="overline" sx={{ m: 0 }}>
        {typeof label === 'string' ? <DataCase text={label} /> : label}
      </Typography>
      <Typography
        component="dd"
        variant="h6"
        sx={{ m: 0, textAlign: 'end', overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' }}
      >
        {children}
      </Typography>
    </Box>
  );
};

export default KeyValueRow;
