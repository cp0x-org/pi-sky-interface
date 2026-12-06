import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import HandlePosition from './stake/HandlePosition';
import Positions from './stake/Positions';
import { StakingPosition } from 'types/staking';
import { FormattedMessage } from 'react-intl';

export default function StakeTab() {
  const { address } = useAccount();
  const { openConnectModal } = useConnectModal();
  const [showNewPosition, setShowNewPosition] = useState(false);
  const [editingPosition, setEditingPosition] = useState<StakingPosition | null>(null);

  const handleOpenNewPosition = () => {
    setEditingPosition(null);
    setShowNewPosition(true);
  };

  const handleEditPosition = (position: StakingPosition) => {
    setEditingPosition(position);
    setShowNewPosition(true);
  };

  const handleBackToPositions = () => {
    setEditingPosition(null);
    setShowNewPosition(false);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h2" component="h1" gutterBottom>
        <FormattedMessage id="stake.title" />
      </Typography>

      {!showNewPosition ? (
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              mb: 2,
              '@media (min-width: 1280px)': { mt: '16px', justifyContent: 'flex-start' }
            }}
          >
            <Button variant="contained" color="primary" onClick={address ? handleOpenNewPosition : () => openConnectModal?.()}>
              <FormattedMessage id={address ? 'stake.openNewPosition' : 'wallet.connect'} />
            </Button>
          </Box>
          <Positions onEditPosition={handleEditPosition} />
        </>
      ) : (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h4" component="h2">
              {editingPosition ? (
                <FormattedMessage id="stake.editPositionNumber" values={{ number: Number(editingPosition.indexPosition) + 1 }} />
              ) : (
                <FormattedMessage id="stake.createNewPosition" />
              )}
            </Typography>
            <Button variant="outlined" color="primary" onClick={handleBackToPositions}>
              <FormattedMessage id="stake.backToPositions" />
            </Button>
          </Box>
          <HandlePosition editMode={!!editingPosition} positionData={editingPosition} />
        </>
      )}
    </Box>
  );
}
