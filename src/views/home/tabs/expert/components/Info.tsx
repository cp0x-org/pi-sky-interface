import { FC } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import CardHeader from '@mui/material/CardHeader';
import { formatUSDS } from 'utils/sky';
import { formatEther } from 'viem';
import ExternalLink from 'components/ExternalLink';
import { SummaryRate } from 'components/SummaryRate';
import { SummaryRow } from 'components/SummaryRow';
import { useStUsdsRate } from 'hooks/useStUsdsRate';
import { useIntl } from 'react-intl';

interface InfoProps {
  usdsBalance?: string;
  stUsdsBalance?: string;
  tvl?: bigint;
  cap?: bigint;
  contractAddress?: string;
}

const Info: FC<InfoProps> = ({ usdsBalance = '0', stUsdsBalance = '0', tvl = 0n, cap = 0n, contractAddress = '' }) => {
  const intl = useIntl();
  const rate = useStUsdsRate();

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
      ></CardHeader>
      <CardContent
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          p: 3,
          pt: 0
        }}
      >
        <SummaryRate label={intl.formatMessage({ id: 'expert.info.rate' })} rate={rate} />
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

          <SummaryRow label={intl.formatMessage({ id: 'expert.info.yourBalanceUsds' })} value={usdsBalance} />
          <SummaryRow label={intl.formatMessage({ id: 'expert.info.yourBalanceStUsds' })} value={stUsdsBalance} />
          <SummaryRow label={intl.formatMessage({ id: 'expert.info.capacity' })} value={formatUSDS(formatEther(cap))} />
          <SummaryRow label={intl.formatMessage({ id: 'expert.info.tvl' })} value={formatUSDS(formatEther(tvl))} />
          <SummaryRow
            label={intl.formatMessage({ id: 'expert.info.remainingCapacity' })}
            value={formatUSDS(formatEther(cap > tvl ? cap - tvl : 0n))}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default Info;
