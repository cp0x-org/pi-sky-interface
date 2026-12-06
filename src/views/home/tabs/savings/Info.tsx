import { FC } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import CardHeader from '@mui/material/CardHeader';
import ExternalLink from 'components/ExternalLink';
import KeyValueRow from 'components/KeyValueRow';
import { SummaryRate } from 'components/SummaryRate';
import { useSavingsRate } from 'hooks/useSavingsRate';
import { useIntl } from 'react-intl';

interface InfoProps {
  balance?: string;
  tvl?: string;
  contractAddress?: string;
}

const Info: FC<InfoProps> = ({ balance = '0', tvl = '0', contractAddress = '' }) => {
  const intl = useIntl();
  const rate = useSavingsRate();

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
        <SummaryRate label={intl.formatMessage({ id: 'savings.info.rate' })} rate={rate} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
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

          <KeyValueRow label={intl.formatMessage({ id: 'savings.info.savingsBalance' })}>{balance} USDS</KeyValueRow>
          <KeyValueRow label={intl.formatMessage({ id: 'common.tvl' })}>{tvl}</KeyValueRow>
        </Box>
      </CardContent>
    </Card>
  );
};

export default Info;
