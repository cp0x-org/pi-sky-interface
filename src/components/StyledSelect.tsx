import { styled } from '@mui/material/styles';
import Select from '@mui/material/Select';

export const StyledSelect = styled(Select)(({ theme }) => ({
  '&, &:hover, &.Mui-disabled': { backgroundColor: 'var(--surface3)' },
  '& .MuiSelect-select': {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    paddingBlock: theme.spacing(1.2),
    paddingInlineStart: theme.spacing(1.5),
    paddingInlineEnd: theme.spacing(4)
  }
}));
