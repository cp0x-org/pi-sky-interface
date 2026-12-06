import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TabPanel, { a11yTabProps } from 'ui-component/TabPanel';
import { usdsContractConfig } from 'config/abi/Usds';
import { savingsUsdsContractConfig } from 'config/abi/SavingsUsds';
import { formatEther } from 'viem';
import { useReadContract, useAccount } from 'wagmi';
import Info from './savings/Info';
import Deposit from './savings/Deposit';
import Withdraw from './savings/Withdraw';
import Typography from '@mui/material/Typography';
import { formatUSDS } from 'utils/sky';
import { useConfigChainId } from 'hooks/useConfigChainId';
import CardHeader from '@mui/material/CardHeader';
import { FormattedMessage, useIntl } from 'react-intl';
import { ActionSummaryLayout } from 'components/ActionSummaryLayout';

export default function SavingsTab() {
  const [operationType, setOperationType] = useState(0);
  const intl = useIntl();
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;
  // const chainId = useChainId();
  const { config: skyConfig } = useConfigChainId();

  const handleOperationChange = (event: React.SyntheticEvent, newValue: number) => {
    setOperationType(newValue);
  };

  const { data: userBalance, isError: userBalanceFailed } = useReadContract({
    ...usdsContractConfig,
    address: skyConfig.contracts.USDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  // sUSDS balanceOf counts shares; the withdraw form and the summary work in USDS assets.
  const { data: savingsAssets, isError: savingsAssetsFailed } = useReadContract({
    ...savingsUsdsContractConfig,
    address: skyConfig.contracts.SavingsUSDS,
    functionName: 'maxWithdraw',
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 60_000 }
  });

  const { data: totalAssets } = useReadContract({
    ...savingsUsdsContractConfig,
    address: skyConfig.contracts.SavingsUSDS,
    functionName: 'totalAssets',
    query: { refetchInterval: 60_000 }
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h2" component="h1" gutterBottom>
        <FormattedMessage id="savings.title" />
      </Typography>

      <Typography variant="h4" component="p" gutterBottom sx={{ mb: 2 }} color="text.secondary">
        <FormattedMessage id="savings.description" />
      </Typography>
      <ActionSummaryLayout>
        <Card data-ui="action-card">
          <CardHeader
            title={intl.formatMessage({ id: 'savings.useCard' })}
            titleTypographyProps={{ variant: 'h5', component: 'h2' }}
            sx={{ p: { xs: 2, sm: 3 } }}
          />
          <CardContent sx={{ pt: 0, px: { xs: 2, sm: 3 } }}>
            <Tabs
              value={operationType}
              onChange={handleOperationChange}
              aria-label={intl.formatMessage({ id: 'savings.operationsAriaLabel' })}
            >
              <Tab label={intl.formatMessage({ id: 'common.supply' })} {...a11yTabProps('savings', 0)} />
              <Tab label={intl.formatMessage({ id: 'common.withdraw' })} {...a11yTabProps('savings', 1)} />
            </Tabs>

            <TabPanel value={operationType} index={0} idPrefix="savings">
              <Deposit userBalance={userBalanceFailed ? undefined : userBalance} />
            </TabPanel>
            <TabPanel value={operationType} index={1} idPrefix="savings">
              <Withdraw savingsBalance={savingsAssetsFailed ? undefined : savingsAssets} />
            </TabPanel>
          </CardContent>
        </Card>
        <Info
          contractAddress={skyConfig.contracts.SavingsUSDS}
          balance={savingsAssets ? formatUSDS(formatEther(savingsAssets)) : '0'}
          tvl={totalAssets ? formatUSDS(formatEther(totalAssets)) + ' USDS' : '$0.00'}
        />
      </ActionSummaryLayout>
    </Box>
  );
}
