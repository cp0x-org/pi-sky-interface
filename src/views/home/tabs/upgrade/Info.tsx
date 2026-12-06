import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import { useTotalUpgraded } from 'hooks/useTotalUpgraded';
import { formatTokenAmount } from 'utils/formatters';
import { useReadContract } from 'wagmi';
import { mkrSkyConverterConfig } from 'config/abi/MkrSkyConverter';
import { useConfigChainId } from 'hooks/useConfigChainId';
import CardHeader from '@mui/material/CardHeader';
// SummaryRow keeps values on one line with whiteSpace: 'nowrap' and fits the font to the value column.
import { SummaryRow } from 'components/SummaryRow';
import { useIntl } from 'react-intl';

export default function Info() {
  const intl = useIntl();
  const { mkrTotal, daiTotal } = useTotalUpgraded();

  const { config: skyConfig } = useConfigChainId();

  const { data: mkrToSkyRate, isLoading: isRateLoading } = useReadContract({
    ...mkrSkyConverterConfig,
    address: skyConfig.contracts.MKRSKYConverter,
    functionName: 'rate'
  });

  return (
    <Card
      data-ui="summary-card"
      sx={{
        '@media (min-width: 1280px)': {
          '& > .MuiCardHeader-root, & > .MuiCardContent-root': { pr: 'var(--value-card-pad-right)' }
        }
      }}
    >
      <CardHeader
        title={intl.formatMessage({ id: 'common.summary' })}
        titleTypographyProps={{ variant: 'h5', component: 'h2' }}
        sx={{ p: { xs: 2, sm: 3 } }}
      />
      <CardContent sx={{ pt: 0, px: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4
          }}
        >
          <SummaryRow label={intl.formatMessage({ id: 'upgrade.info.mkrTotalUpgraded' })} value={formatTokenAmount(mkrTotal, 4) || 'MKR'} />
          <SummaryRow
            label={intl.formatMessage({ id: 'upgrade.info.skyTotalUpgraded' })}
            value={
              !isRateLoading && mkrTotal !== undefined && mkrToSkyRate !== undefined
                ? formatTokenAmount((BigInt(mkrTotal) * BigInt(mkrToSkyRate)).toString(), 2)
                : 'SKY'
            }
          />
          <SummaryRow
            label={intl.formatMessage({ id: 'upgrade.info.daiTotalUpgraded' })}
            value={formatTokenAmount(daiTotal, 2) || '0 DAI'}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
