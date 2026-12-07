import { Box, Button, styled } from '@mui/material';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import type { ComponentPropsWithRef } from 'react';
import { FormattedMessage } from 'react-intl';
import { useAccount } from 'wagmi';

const StyledCardRoot = styled(Box)({
  width: '100%',
  backgroundColor: 'transparent',
  boxShadow: 'none'
});

export function StyledCard({ children, sx = [], ...props }: ComponentPropsWithRef<typeof StyledCardRoot>) {
  const { isConnected } = useAccount();
  const { openConnectModal } = useConnectModal();

  return (
    <StyledCardRoot
      {...props}
      sx={
        isConnected
          ? sx
          : [
              { '& .MuiButton-contained.MuiButton-fullWidth:not([data-ui="form-connect"])': { display: 'none' } },
              ...(Array.isArray(sx) ? sx : [sx])
            ]
      }
    >
      {children}
      {!isConnected && (
        <Button
          data-ui="form-connect"
          variant="contained"
          color="primary"
          fullWidth
          sx={{ mt: 2 }}
          onClick={() => openConnectModal?.()}
        >
          <FormattedMessage id="wallet.connect" />
        </Button>
      )}
    </StyledCardRoot>
  );
}
