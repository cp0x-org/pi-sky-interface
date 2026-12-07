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
import { formatBalance } from 'utils/exactAmount';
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

  const { data: userUsdsBalance, isError: userUsdsBalanceFailed } = useReadContract({
    ...usdsContractConfig,
    address: skyConfig.contracts.USDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const { data: userStUsdsBalance } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const { data: userMaxWithdrawBalance, isError: userMaxWithdrawBalanceFailed } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'maxWithdraw',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const { data: totalAssets, isError: totalAssetsFailed } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'totalAssets',
    query: { refetchInterval: 60_000 }
  });

  const { data: str, isError: strFailed } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'str',
    query: { refetchInterval: 60_000 }
  });

  const { data: capacity, isError: capacityFailed } = useReadContract({
    ...stUsdsContractConfig,
    address: skyConfig.contracts.STUSDS,
    functionName: 'cap',
    query: { refetchInterval: 60_000 }
  });

  // An input of the capacity gate is known only while its latest read succeeded (React Query keeps old data on failure).
  const assetsKnown = totalAssetsFailed ? undefined : totalAssets;
  const capKnown = capacityFailed ? undefined : capacity;
  const strKnown = strFailed ? undefined : str;

  // stUSDS takes a deposit only while its assets plus the deposit stay within cap. A deposit sized now must still fit when
  // mined, so 30 minutes of accrual at str are kept as a margin (as app.sky.money does).
  const RAY = 10n ** 27n;
  const remainingCapacity =
    capKnown !== undefined && assetsKnown !== undefined ? (capKnown > assetsKnown ? capKnown - assetsKnown : 0n) : undefined;
  const accrualMargin =
    assetsKnown === undefined || strKnown === undefined ? undefined : strKnown > RAY ? (assetsKnown * (strKnown - RAY) * 1800n) / RAY : 0n;
  const depositCapacity =
    remainingCapacity === undefined || accrualMargin === undefined
      ? undefined
      : remainingCapacity > accrualMargin
        ? remainingCapacity - accrualMargin
        : 0n;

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
                <Stake
                  userBalance={userUsdsBalanceFailed ? undefined : userUsdsBalance}
                  rewardAddress={skyConfig.contracts.STUSDS}
                  depositCapacity={depositCapacity}
                />
              </TabPanel>
              <TabPanel value={operationType} index={1} idPrefix="expert">
                <Withdraw
                  maxWithdrawBalance={
                    userMaxWithdrawBalanceFailed || userMaxWithdrawBalance === undefined ? undefined : formatBalance(userMaxWithdrawBalance)
                  }
                  maxWithdrawBalanceRaw={userMaxWithdrawBalanceFailed ? undefined : userMaxWithdrawBalance}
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
            tvl={totalAssets}
            cap={capacity}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
