import { FC } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import CardHeader from '@mui/material/CardHeader';
import ExternalLink from 'components/ExternalLink';
import KeyValueRow from 'components/KeyValueRow';
import { useIntl } from 'react-intl';

interface InfoProps {
  rate?: number | null;
  balance?: string;
  tvl?: string;
  contractAddress?: string;
}

const Info: FC<InfoProps> = ({ rate, balance = '0', tvl = '0', contractAddress = '' }) => {
  const intl = useIntl();

  return (
    <Card
      data-ui="summary-card"
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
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
      <CardContent
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          px: { xs: 2, sm: 3 },
          py: 3
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            maxWidth: 640,
            gap: 4
          }}
        >
          <ExternalLink
            href={`https://etherscan.io/address/${contractAddress}`}
            label={intl.formatMessage({ id: 'common.viewContract' })}
            sx={{ width: '100%' }}
          >
            {intl.formatMessage({ id: 'common.viewContract' })}
          </ExternalLink>

          {rate !== undefined && (
            <KeyValueRow label={intl.formatMessage({ id: 'rewards.info.apr' })}>{rate === null ? '—' : `${rate.toFixed(2)}%`}</KeyValueRow>
          )}
          <KeyValueRow label={intl.formatMessage({ id: 'rewards.info.stakingBalance' })}>{balance} USDS</KeyValueRow>
          <KeyValueRow label={intl.formatMessage({ id: 'common.tvl' })}>{tvl}</KeyValueRow>
        </Box>
      </CardContent>
    </Card>
  );
};

export default Info;
