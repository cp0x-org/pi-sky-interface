import { Button, styled } from '@mui/material';

export const PercentButton = styled(Button)({
  minWidth: 0,
  minHeight: 30,
  padding: '4px 8px',
  borderRadius: 'var(--r-chip)',
  fontSize: 'var(--t-meta-size)',
  color: 'var(--ink2)',
  backgroundColor: 'var(--surface3)',
  '&:hover': { backgroundColor: 'var(--menu-hover)' },
  '&.Mui-disabled': { backgroundColor: 'var(--surface3)' }
});
