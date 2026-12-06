import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import { useTotalUpgraded } from 'hooks/useTotalUpgraded';
import { formatTokenAmount } from 'utils/formatters';
import CardHeader from '@mui/material/CardHeader';
// SummaryRow keeps values on one line with whiteSpace: 'nowrap' and fits the font to the value column.
import { SummaryRow } from 'components/SummaryRow';
import { useIntl } from 'react-intl';

export default function Info() {
  const intl = useIntl();
  const { mkrTotal, daiTotal, skyTotal } = useTotalUpgraded();
  // daiUpgraded is net: DAI upgraded minus USDS reverted through the converter, so the row names the direction.
  const daiNet = daiTotal === null ? null : BigInt(daiTotal);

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
          <SummaryRow
            label={intl.formatMessage({ id: 'upgrade.info.mkrTotalUpgraded' })}
            value={mkrTotal === null ? '—' : formatTokenAmount(mkrTotal, 4)}
          />
          <SummaryRow
            label={intl.formatMessage({ id: 'upgrade.info.skyTotalUpgraded' })}
            value={skyTotal === null ? '—' : formatTokenAmount(skyTotal, 2)}
          />
          <SummaryRow
            label={intl.formatMessage({ id: daiNet !== null && daiNet < 0n ? 'upgrade.info.netUsdsReverted' : 'upgrade.info.netDaiUpgraded' })}
            value={daiNet === null ? '—' : formatTokenAmount((daiNet < 0n ? -daiNet : daiNet).toString(), 2)}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
