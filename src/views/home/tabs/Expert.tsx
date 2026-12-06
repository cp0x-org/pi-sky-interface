import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TabPanel, { a11yTabProps } from 'ui-component/TabPanel';
import Info from './expert/components/Info';
import Stake from './expert/components/Stake';
import Withdraw from './expert/components/Withdraw';
import { useAccount, useReadContract } from 'wagmi';
import { usdsContractConfig } from 'config/abi/Usds';
import Typography from '@mui/material/Typography';
import { formatEther } from 'viem';
import { formatUSDS } from 'utils/sky';
import { useConfigChainId } from 'hooks/useConfigChainId';
import CardHeader from '@mui/material/CardHeader';
import { stUsdsContractConfig } from 'config/abi/StUsds';
import { FormattedMessage, useIntl } from 'react-intl';

export default function ExpertTab() {
  const [operationType, setOperationType] = useState(0);
  const intl = useIntl();
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;
  const { config: skyConfig } = useConfigChainId();

  const handleOperationChange = (event: React.SyntheticEvent, newValue: number) => {
    setOperationType(newValue);
  };

  const { data: userUsdsBalance } = useReadContract({
    ...usdsContractConfig,
    address: skyConfig.contracts.USDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address
    }
  });

  const { data: userStUsdsBalance } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address
    }
  });

  const { data: userMaxWithdrawBalance } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'maxWithdraw',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address
    }
  });

  const { data: totalSupply } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'totalSupply'
  });

  const { data: capacity } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'cap'
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h2" component="h1" gutterBottom>
        stUSDS
      </Typography>
      <Typography variant="h4" component="p" gutterBottom sx={{ mb: 2 }} color="text.secondary">
        <FormattedMessage id="expert.description" />
      </Typography>
      <Grid
        container
        spacing={3}
        sx={{
          alignItems: 'stretch',
          '& > .MuiGrid-root': { display: 'flex', minWidth: 0 },
          '@media (min-width: 1280px)': {
            display: 'grid',
            gridTemplateColumns: 'var(--expert-action-w) var(--expert-summary-w)',
            gap: 'var(--card-gap)',
            justifyContent: 'center',
            mt: 3,
            '& > .MuiGrid-root': { width: '100%' }
          },
          '@media (min-width: 1680px)': { justifyContent: 'start' }
        }}
      >
        <Grid size={{ xs: 12, md: 7 }}>
          <Card data-ui="action-card" sx={{ width: '100%' }}>
            <CardHeader
              title={intl.formatMessage({ id: 'common.useStaking' })}
              titleTypographyProps={{ variant: 'h5', component: 'h2' }}
              sx={{ p: { xs: 2, sm: 3 } }}
            />
            <CardContent sx={{ pt: 0, px: { xs: 2, sm: 3 } }}>
              <Tabs
                value={operationType}
                onChange={handleOperationChange}
                aria-label={intl.formatMessage({ id: 'expert.operationsAriaLabel' })}
              >
                <Tab label={intl.formatMessage({ id: 'common.supply' })} {...a11yTabProps('expert', 0)} />
                <Tab label={intl.formatMessage({ id: 'common.withdraw' })} {...a11yTabProps('expert', 1)} />
              </Tabs>
              <TabPanel value={operationType} index={0} idPrefix="expert">
                <Stake userBalance={userUsdsBalance} rewardAddress={skyConfig.contracts.STUSDS} />
              </TabPanel>
              <TabPanel value={operationType} index={1} idPrefix="expert">
                <Withdraw
                  maxWithdrawBalance={userMaxWithdrawBalance ? Number(formatEther(userMaxWithdrawBalance)).toFixed(4) : '0'}
                  maxWithdrawBalanceRaw={userMaxWithdrawBalance ? BigInt(userMaxWithdrawBalance) : 0n}
                  rewardAddress={skyConfig.contracts.STUSDS}
                />
              </TabPanel>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Info
            contractAddress={skyConfig.contracts.STUSDS}
            usdsBalance={userUsdsBalance ? formatUSDS(formatEther(userUsdsBalance)) : '0'}
            stUsdsBalance={userStUsdsBalance ? formatUSDS(formatEther(userStUsdsBalance)) : '0'}
            tvl={totalSupply}
            cap={capacity}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
