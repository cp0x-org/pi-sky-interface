import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TabPanel, { a11yTabProps } from 'ui-component/TabPanel';
import Info from './components/Info';
import Stake from './components/Stake';
import Withdraw from './components/Withdraw';
import { useAccount, useReadContract, useReadContracts } from 'wagmi';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { formatEther } from 'viem';
import { farmApr } from 'utils/rates';
import { formatUSDS } from 'utils/sky';
import { useConfigChainId } from 'hooks/useConfigChainId';
import { useFarmPeriodTime } from 'hooks/useFarmPeriodTime';
import { useSpkPriceUsd } from 'hooks/useSpkPriceUsd';
import CardHeader from '@mui/material/CardHeader';
import { usdsSpkRewardContractConfig } from 'config/abi/UsdsSpkReward';
import { FormattedMessage, useIntl } from 'react-intl';
import { ActionSummaryLayout } from 'components/ActionSummaryLayout';

export default function USDSSpkTab() {
  const [operationType, setOperationType] = useState(0);
  const intl = useIntl();
  const navigate = useNavigate();
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;
  const { config: skyConfig } = useConfigChainId();

  const handleOperationChange = (event: React.SyntheticEvent, newValue: number) => {
    setOperationType(newValue);
  };

  const handleBack = () => {
    navigate('/rewards');
  };

  const { data: userRewardBalance } = useReadContract({
    ...usdsSpkRewardContractConfig,
    address: skyConfig.contracts.UsdsSpkRewards,
    functionName: 'earned',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address
    }
  });

  const { data: userBalance, isError: userBalanceFailed } = useReadContract({
    ...usdsSpkRewardContractConfig,
    address: skyConfig.contracts.USDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const { data: stakedBalance, isError: stakedBalanceFailed } = useReadContract({
    ...usdsSpkRewardContractConfig,
    address: skyConfig.contracts.UsdsSpkRewards,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const spkFarm = { ...usdsSpkRewardContractConfig, address: skyConfig.contracts.UsdsSpkRewards };
  const { data: farmReads, refetch } = useReadContracts({
    contracts: [
      { ...spkFarm, functionName: 'totalSupply' },
      { ...spkFarm, functionName: 'periodFinish' },
      { ...spkFarm, functionName: 'rewardRate' }
    ],
    query: { refetchInterval: 60_000 }
  });
  const totalSupply = farmReads?.[0].result;
  const periodFinish = farmReads?.[1].result;
  const rewardRate = farmReads?.[2].result;
  const nowSeconds = useFarmPeriodTime([periodFinish], () => void refetch());
  const spkPrice = useSpkPriceUsd();
  const apr =
    rewardRate !== undefined && totalSupply !== undefined && periodFinish !== undefined
      ? farmApr(rewardRate, totalSupply, periodFinish, nowSeconds, spkPrice)
      : null;

  return (
    <Box sx={{ width: '100%' }}>
      <Button variant="outlined" onClick={handleBack} sx={{ mb: 2 }}>
        <FormattedMessage id="rewards.backToRewards" />
      </Button>
      <Typography variant="h2" component="h1" gutterBottom>
        <FormattedMessage id="rewards.usdsSpk.title" />
      </Typography>
      <Typography variant="h4" component="p" gutterBottom sx={{ mb: 2 }} color="text.secondary">
        <FormattedMessage id="rewards.usdsSpk.description" />
      </Typography>
      <ActionSummaryLayout>
        <Card data-ui="action-card">
          <CardHeader
            title={intl.formatMessage({ id: 'common.useStaking' })}
            titleTypographyProps={{ variant: 'h5', component: 'h2' }}
            sx={{ p: { xs: 2, sm: 3 } }}
          />
          <CardContent sx={{ pt: 0, px: { xs: 2, sm: 3 } }}>
            <Tabs
              value={operationType}
              onChange={handleOperationChange}
              aria-label={intl.formatMessage({ id: 'rewards.usdsSpk.operationsAriaLabel' })}
            >
              <Tab label={intl.formatMessage({ id: 'common.supply' })} {...a11yTabProps('usdsspk', 0)} />
              {userRewardBalance ? (
                <Tab label={intl.formatMessage({ id: 'common.withdrawClaim' })} {...a11yTabProps('usdsspk', 1)} />
              ) : (
                <Tab label={intl.formatMessage({ id: 'common.withdraw' })} {...a11yTabProps('usdsspk', 1)} />
              )}
            </Tabs>

            <TabPanel value={operationType} index={0} idPrefix="usdsspk">
              <Stake userBalance={userBalanceFailed ? undefined : userBalance} rewardAddress={skyConfig.contracts.UsdsSpkRewards} />
            </TabPanel>
            <TabPanel value={operationType} index={1} idPrefix="usdsspk">
              <Withdraw
                stakedBalance={stakedBalanceFailed ? undefined : stakedBalance}
                rewardBalance={userRewardBalance}
                rewardAddress={skyConfig.contracts.UsdsSpkRewards}
                tokenSymbol={'SPK'}
              />
            </TabPanel>
          </CardContent>
        </Card>
        <Info
          contractAddress={skyConfig.contracts.UsdsSpkRewards}
          rate={apr}
          balance={stakedBalance ? formatUSDS(formatEther(stakedBalance)) : '0'}
          tvl={totalSupply ? formatUSDS(formatEther(totalSupply)) + ' USDS' : '$0.00'}
        />
      </ActionSummaryLayout>
    </Box>
  );
}
