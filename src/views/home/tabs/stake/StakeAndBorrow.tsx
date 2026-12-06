import { Box, Typography } from '@mui/material';
import { FC } from 'react';
import { ReactComponent as SkyLogo } from 'assets/images/sky/ethereum/sky.svg';
import { formatEther, parseEther } from 'viem';
import { bigintToInputAmount } from 'utils/amountInput';
import { formatBalance, formatExactAmount, percentOfWei } from 'utils/exactAmount';
import { StyledCard } from 'components/StyledCard';
import { StyledTextField, type AmountState } from 'components/StyledTextField';
import { PercentButton } from 'components/PercentButton';
import { useIntl } from 'react-intl';

interface Props {
  userBalance?: bigint;
  stakedAmount: string;
  onChange: (v: string) => void;
  originalAmount?: string;
  editMode?: boolean;
}

const isAmountTooLarge = (amount: string, balance: bigint | undefined): boolean => {
  if (balance === undefined) return false;

  try {
    return parseEther(amount) > balance;
  } catch {
    return false;
  }
};

const StakeAndBorrow: FC<Props> = ({ userBalance, stakedAmount = '0', onChange, originalAmount, editMode = false }) => {
  const intl = useIntl();
  const error =
    stakedAmount && isAmountTooLarge(stakedAmount, userBalance)
      ? intl.formatMessage({ id: 'stake.amountExceedsBalance' }, { max: userBalance === undefined ? '—' : formatBalance(userBalance) })
      : null;

  const handlePercentClick = (percent: number) => {
    if (!userBalance) return;
    onChange(formatEther(percentOfWei(userBalance, percent)));
  };

  return (
    <StyledCard>
      <Box p={0}>
        <Typography variant="overline" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
          {editMode && originalAmount
            ? intl.formatMessage({ id: 'stake.howMuchSkyInPosition' }, { current: originalAmount })
            : intl.formatMessage({ id: 'stake.howMuchSkyStake' })}
        </Typography>

        {editMode && originalAmount && (
          <Box
            sx={{
              p: 2,
              mb: 2,
              bgcolor: 'var(--surface3)',
              borderRadius: 'var(--r-control)'
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">{intl.formatMessage({ id: 'stake.newTotalAmount' })}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', overflowWrap: 'anywhere' }}>
                    {formatExactAmount(stakedAmount || '0')} + {formatExactAmount(originalAmount)} ={' '}
                    {formatExactAmount(bigintToInputAmount(parseEther(stakedAmount || '0') + parseEther(originalAmount), 18))} SKY
                  </Typography>
                </Box>
              </>
            </Box>
          </Box>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <StyledTextField
            slotProps={{
              htmlInput: {
                lang: 'en',
                inputMode: 'decimal',
                'aria-label': intl.formatMessage({ id: 'a11y.amountSkyStake' }),
                'aria-invalid': !!error,
                'aria-describedby': error ? 'stake-amount-error stake-amount-balance' : 'stake-amount-balance'
              }
            }}
            fullWidth
            type="number"
            placeholder={intl.formatMessage({ id: 'form.enterAmountPlaceholder' })}
            value={stakedAmount}
            onChange={(e) => {
              const state = (e.target as unknown as { state: AmountState }).state;
              onChange(state === 'amount' ? e.target.value : '');
            }}
            error={!!error}
            sx={{
              '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                '-webkit-appearance': 'none',
                margin: 0
              },
              '& input[type=number]': {
                '-moz-appearance': 'textfield'
              }
            }}
          />

          <Box
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'center'
            }}
          >
            <SkyLogo width="24" height="24" aria-hidden />
            <Typography>SKY</Typography>
          </Box>
        </Box>

        {error && (
          <Typography id="stake-amount-error" color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
            {error}
          </Typography>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="text.secondary" id="stake-amount-balance">
              {userBalance === undefined ? '—' : formatBalance(userBalance)} SKY
            </Typography>
          </Box>
          <Box
            sx={{
              display: {
                xs: 'none',
                sm: 'flex'
              },
              gap: 1
            }}
          >
            <PercentButton
              onClick={() => handlePercentClick(25)}
              aria-label={intl.formatMessage({ id: 'a11y.setPercent' }, { percent: 25 })}
            >
              25%
            </PercentButton>
            <PercentButton
              onClick={() => handlePercentClick(50)}
              aria-label={intl.formatMessage({ id: 'a11y.setPercent' }, { percent: 50 })}
            >
              50%
            </PercentButton>
            <PercentButton
              onClick={() => handlePercentClick(100)}
              aria-label={intl.formatMessage({ id: 'a11y.setPercent' }, { percent: 100 })}
            >
              100%
            </PercentButton>
          </Box>
        </Box>
      </Box>
    </StyledCard>
  );
};

export default StakeAndBorrow;
