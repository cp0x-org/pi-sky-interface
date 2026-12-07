import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TabPanel, { a11yTabProps } from 'ui-component/TabPanel';
import Typography from '@mui/material/Typography';
import UpgradeAssets from './upgrade/UpgradeAssets';
import RevertAssets from './upgrade/RevertAssets';
import { useAccount, useReadContract } from 'wagmi';
import { usdsContractConfig } from 'config/abi/Usds';
import { useConfigChainId } from 'hooks/useConfigChainId';
import { daiContractConfig } from 'config/abi/Dai';
import { mkrContractConfig } from 'config/abi/Mkr';
import Info from './upgrade/Info';
import CardHeader from '@mui/material/CardHeader';
import { FormattedMessage, useIntl } from 'react-intl';
import { ActionSummaryLayout } from 'components/ActionSummaryLayout';

export default function UpgradeTab() {
  const [operationType, setOperationType] = useState(0);
  const intl = useIntl();
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;
  const { config: skyConfig } = useConfigChainId();

  const handleOperationChange = (event: React.SyntheticEvent, newValue: number) => {
    setOperationType(newValue);
  };

  const { data: daiUserBalance, isError: daiUserBalanceFailed } = useReadContract({
    ...daiContractConfig,
    address: skyConfig.contracts.DAI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const { data: mkrUserBalance, isError: mkrUserBalanceFailed } = useReadContract({
    ...mkrContractConfig,
    address: skyConfig.contracts.MKR,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  const { data: usdsUserBalance, isError: usdsUserBalanceFailed } = useReadContract({
    ...usdsContractConfig,
    address: skyConfig.contracts.USDS,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 60_000
    }
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h2" component="h1" gutterBottom>
        <FormattedMessage id="upgrade.title" />
      </Typography>
      <Typography variant="h4" component="p" gutterBottom sx={{ mb: 2 }} color="text.secondary">
        <FormattedMessage id="upgrade.description" />
      </Typography>
      <ActionSummaryLayout>
        <Card data-ui="action-card">
          <CardHeader
            title={intl.formatMessage({ id: 'upgrade.useCard' })}
            titleTypographyProps={{ variant: 'h5', component: 'h2' }}
            sx={{ p: { xs: 2, sm: 3 } }}
          />
          <CardContent sx={{ pt: 0, px: { xs: 2, sm: 3 } }}>
            <Tabs
              value={operationType}
              onChange={handleOperationChange}
              aria-label={intl.formatMessage({ id: 'upgrade.operationsAriaLabel' })}
            >
              <Tab label={intl.formatMessage({ id: 'upgrade.tab.upgrade' })} {...a11yTabProps('upgrade', 0)} />
              <Tab label={intl.formatMessage({ id: 'upgrade.tab.revert' })} {...a11yTabProps('upgrade', 1)} />
            </Tabs>

            <TabPanel value={operationType} index={0} idPrefix="upgrade">
              <UpgradeAssets
                daiUserBalance={daiUserBalanceFailed ? undefined : daiUserBalance}
                mkrUserBalance={mkrUserBalanceFailed ? undefined : mkrUserBalance}
              />
            </TabPanel>
            <TabPanel value={operationType} index={1} idPrefix="upgrade">
              <RevertAssets usdsUserBalance={usdsUserBalanceFailed ? undefined : usdsUserBalance} />
            </TabPanel>
          </CardContent>
        </Card>
        <Info />
      </ActionSummaryLayout>
    </Box>
  );
}
