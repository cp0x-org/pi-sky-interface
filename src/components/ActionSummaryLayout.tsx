import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const ActionSummaryLayout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: theme.spacing(3),
  alignItems: 'stretch',
  '@container sky-page (min-width: 960px)': {
    gridTemplateColumns: 'fit-content(516px) fit-content(420px)',
    justifyContent: 'center',
    '& > [data-ui="summary-card"]': { minWidth: 360 }
  },
  '@media (min-width: 1280px)': {
    gridTemplateColumns: 'var(--action-card-w) var(--summary-card-w)',
    gap: 'var(--card-gap)',
    justifyContent: 'center',
    '& > [data-ui="action-card"], & > [data-ui="summary-card"]': { minWidth: 0 }
  },
  '@media (min-width: 1680px)': {
    justifyContent: 'start'
  }
}));
