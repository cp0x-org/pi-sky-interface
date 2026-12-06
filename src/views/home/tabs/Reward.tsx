import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';
import { formatEther } from 'viem';
import { useReadContracts } from 'wagmi';
import KeyValueRow from 'components/KeyValueRow';
import { groveRewardsConfig } from 'config/abi/GroveRewards';
import { stakingRewardContractConfig } from 'config/abi/StakingReward';
import { usdsSpkRewardContractConfig } from 'config/abi/UsdsSpkReward';
import { useConfigChainId } from 'hooks/useConfigChainId';
import { useFarmPeriodTime } from 'hooks/useFarmPeriodTime';
import { useSpkPriceUsd } from 'hooks/useSpkPriceUsd';
import { farmApr, farmEnded } from 'utils/rates';
import { formatShortUSDS } from 'utils/sky';

const RewardCard = styled(Paper)<{ component?: React.ElementType; to?: string }>(({ theme }) => ({
  display: 'block',
  padding: theme.spacing(3),
  color: theme.palette.text.primary,
  textDecoration: 'none',
  cursor: 'pointer',
  transition: 'transform 0.2s, box-shadow 0.2s',
  '&:hover': {
    transform: 'translateY(-4px)',
    backgroundColor: 'var(--surface3)'
  }
}));

export default function RewardTab() {
  const { config: skyConfig } = useConfigChainId();
  const spkPrice = useSpkPriceUsd();
  const skyFarm = { ...stakingRewardContractConfig, address: skyConfig.contracts.StakingRewards };
  const chronicleFarm = { ...stakingRewardContractConfig, address: skyConfig.contracts.ChroniclePoints };
  const spkFarm = { ...usdsSpkRewardContractConfig, address: skyConfig.contracts.UsdsSpkRewards };
  const groveFarm = { ...groveRewardsConfig, address: skyConfig.contracts.GroveRewards };
  const { data: farmReads = [], refetch } = useReadContracts({
    contracts: [
      { ...skyFarm, functionName: 'totalSupply' },
      { ...skyFarm, functionName: 'periodFinish' },
      { ...chronicleFarm, functionName: 'totalSupply' },
      { ...chronicleFarm, functionName: 'periodFinish' },
      { ...spkFarm, functionName: 'totalSupply' },
      { ...spkFarm, functionName: 'periodFinish' },
      { ...groveFarm, functionName: 'totalSupply' },
      { ...groveFarm, functionName: 'periodFinish' },
      { ...spkFarm, functionName: 'rewardRate' }
    ],
    query: { refetchInterval: 60_000 }
  });
  const [skySupply, skyFinish, chronicleSupply, chronicleFinish, spkSupply, spkFinish, groveSupply, groveFinish, spkRewardRate] = farmReads;
  const rewardRate = spkRewardRate?.result;
  const farmStats = [
    { id: 'usdsSky', to: '/rewards/usdsgetsky', totalSupply: skySupply?.result, periodFinish: skyFinish?.result },
    { id: 'chronicle', to: '/rewards/chronicle', totalSupply: chronicleSupply?.result, periodFinish: chronicleFinish?.result },
    { id: 'usdsSpk', to: '/rewards/usdsgetspk', totalSupply: spkSupply?.result, periodFinish: spkFinish?.result },
    { id: 'usdsGrove', to: '/rewards/usdsgetgrove', totalSupply: groveSupply?.result, periodFinish: groveFinish?.result }
  ];
  const nowSeconds = useFarmPeriodTime(
    farmStats.map(({ periodFinish }) => periodFinish),
    () => void refetch()
  );

  return (
    <Box>
      <Typography variant="h2" component="h1" gutterBottom>
        <FormattedMessage id="rewards.title" />
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 3 },
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          '@container sky-page (width < 260px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
          '@media (min-width: 1280px)': {
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 'var(--rewards-gap)'
          }
        }}
      >
        {farmStats.map(({ id, to, totalSupply, periodFinish }) => {
          const ended = periodFinish !== undefined && farmEnded(periodFinish, nowSeconds);
          const isSpk = id === 'usdsSpk';
          const apr =
            isSpk && rewardRate !== undefined && totalSupply !== undefined && periodFinish !== undefined
              ? farmApr(rewardRate, totalSupply, periodFinish, nowSeconds, spkPrice)
              : null;

          return (
            <RewardCard key={id} component={RouterLink} to={to}>
              <Typography variant="h4" component="h2">
                <FormattedMessage id={`rewards.${id}.title`} />
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <FormattedMessage id={`rewards.${id}.cardDescription`} />
              </Typography>
              <Box sx={{ mt: 2, display: 'grid', gap: 0.5 }}>
                <KeyValueRow label={<FormattedMessage id="rewards.card.tvl" />} divider={false}>
                  {totalSupply === undefined ? '—' : `${formatShortUSDS(formatEther(totalSupply))} USDS`}
                </KeyValueRow>
                {isSpk && (
                  <KeyValueRow label={<FormattedMessage id="rewards.card.apr" />} divider={false}>
                    {apr === null ? '—' : `${apr.toFixed(2)}%`}
                  </KeyValueRow>
                )}
                {ended && (
                  <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id="rewards.card.ended" />
                  </Typography>
                )}
              </Box>
            </RewardCard>
          );
        })}
      </Box>
    </Box>
  );
}
