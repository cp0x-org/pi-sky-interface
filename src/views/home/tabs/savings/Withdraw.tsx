import { Box, Typography, Button } from '@mui/material';
import { FC, useState, useCallback } from 'react';
import { ReactComponent as UsdsLogo } from 'assets/images/sky/usds.svg';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { savingsUsdsContractConfig } from 'config/abi/SavingsUsds';
import { formatEther, parseEther } from 'viem';
import { useConfigChainId } from 'hooks/useConfigChainId';
import { StyledCard } from 'components/StyledCard';
import { StyledTextField } from 'components/StyledTextField';
import { PercentButton } from 'components/PercentButton';
import { formatBalance, percentOfWei } from 'utils/exactAmount';
import { dispatchError, dispatchSuccess } from 'utils/snackbar';
import StatusLive from 'components/StatusLive';
import { FormattedMessage, useIntl } from 'react-intl';

interface Props {
  savingsBalance?: bigint;
}

// Transaction states
type TxState = 'idle' | 'submitting' | 'submitted' | 'confirmed' | 'error';

// Custom hook for transaction management
const useTransaction = () => {
  const [txState, setTxState] = useState<TxState>('idle');
  const [isCompleted, setIsCompleted] = useState(false);

  const { writeContract, error: txError, isError: isTxError, isSuccess: isTxSubmitted, data: txHash } = useWriteContract();

  const {
    isSuccess: isTxConfirmed,
    isError: isTxConfirmError,
    error: txConfirmError
  } = useWaitForTransactionReceipt({
    hash: txHash,
    query: { enabled: !!txHash }
  });

  // Reset the transaction state
  const resetTx = useCallback(() => {
    if (txState === 'error') {
      setTxState('idle');
    }
  }, [txState]);

  // Process transaction status changes
  const processTxState = useCallback(() => {
    if (isTxSubmitted && txState === 'idle') {
      setTxState('submitted');
      console.log('Transaction submitted:', txHash);
    } else if (isTxConfirmed && txState === 'submitted') {
      setTxState('confirmed');
      setIsCompleted(true);
      console.log('Transaction confirmed!');
    } else if ((isTxError || isTxConfirmError) && txState !== 'error') {
      setTxState('error');
      console.error('Transaction failed:', txError || txConfirmError);
    }
  }, [isTxSubmitted, isTxConfirmed, isTxError, isTxConfirmError, txState, txHash, txError, txConfirmError]);

  return {
    writeContract,
    txState,
    txHash,
    isCompleted,
    isTxConfirmed,
    resetTx,
    processTxState
  };
};

const Withdraw: FC<Props> = ({ savingsBalance }) => {
  const intl = useIntl();
  const [amount, setAmount] = useState<string>('');
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;
  const { config: skyConfig } = useConfigChainId();

  // Use transaction hook
  const withdrawTx = useTransaction();

  // Track completion
  const [isWithdrawed, setIsWithdrawed] = useState(false);

  // Handle percentage button clicks
  const handlePercentClick = useCallback(
    (percent: number) => {
      if (!savingsBalance) return;

      setAmount(formatEther(percentOfWei(savingsBalance, percent)));
    },
    [savingsBalance]
  );

  // Process transaction states
  useCallback(() => {
    withdrawTx.processTxState();

    // Update withdraw status when confirmed
    if (withdrawTx.txState === 'confirmed' && !isWithdrawed) {
      setIsWithdrawed(true);
      dispatchSuccess(intl.formatMessage({ id: 'tx.usdsWithdrawn' }));
    }

    // Handle errors
    if (withdrawTx.txState === 'error') {
      dispatchError(intl.formatMessage({ id: 'tx.usdsWithdrawFailed' }));
    }
  }, [withdrawTx, isWithdrawed, intl])();

  // Handle amount change
  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setAmount(e.target.value);
      if (withdrawTx.txState === 'error') {
        withdrawTx.resetTx();
      }
    },
    [withdrawTx]
  );

  // Handle main button click
  const handleMainButtonClick = useCallback(async () => {
    if (!amount) {
      console.log('Withdraw amount is empty');
      dispatchError(intl.formatMessage({ id: 'tx.pleaseSetAmount' }));
      return;
    }

    // Reset error states if trying again
    if (withdrawTx.txState === 'error') {
      withdrawTx.resetTx();
    }

    const amountInWei = parseEther(amount);
    console.log('Attempting withdrawal with amount:', amount, 'Wei:', amountInWei.toString());

    try {
      if (!isWithdrawed) {
        console.log('Initiating withdraw transaction...');
        withdrawTx.writeContract({
          ...savingsUsdsContractConfig,
          address: skyConfig.contracts.SavingsUSDS,
          functionName: 'withdraw',
          args: [BigInt(amountInWei), address as `0x${string}`, address as `0x${string}`]
        });
      }
    } catch (error) {
      console.error('Transaction failed:', error);
      dispatchError(intl.formatMessage({ id: 'tx.transactionFailed' }));
    }
  }, [amount, isWithdrawed, withdrawTx, skyConfig.contracts.SavingsUSDS, address, intl]);

  // Compute button text based on transaction states
  const getButtonText = useCallback(() => {
    if (!amount) {
      return intl.formatMessage({ id: 'btn.enterAmount' });
    }

    if (!isWithdrawed) {
      if (withdrawTx.txHash && !withdrawTx.isTxConfirmed) {
        return intl.formatMessage({ id: 'btn.withdrawingUsds' });
      }
      if (withdrawTx.txState === 'error') {
        return intl.formatMessage({ id: 'btn.withdrawalFailedTryAgain' });
      }
      return intl.formatMessage({ id: 'btn.withdraw' });
    }

    return intl.formatMessage({ id: 'btn.success' });
  }, [amount, isWithdrawed, withdrawTx.txHash, withdrawTx.isTxConfirmed, withdrawTx.txState, intl]);

  // Determine if button should be disabled
  const isButtonDisabled = useCallback(() => {
    if (!amount) return true;

    try {
      const balance = savingsBalance;
      if (balance === undefined || parseEther(amount) > balance) return true;
    } catch {
      return true;
    }

    // Disable during transaction
    if (withdrawTx.txHash && !withdrawTx.isTxConfirmed) return true;

    // Disable when completed
    return isWithdrawed;
  }, [amount, savingsBalance, withdrawTx.txHash, withdrawTx.isTxConfirmed, isWithdrawed]);

  const getAmountHelperText = () => {
    if (!amount || savingsBalance === undefined || isWithdrawed) return undefined;

    try {
      return parseEther(amount) > savingsBalance ? intl.formatMessage({ id: 'form.amountExceedsBalance' }) : undefined;
    } catch {
      return undefined;
    }
  };

  // Determine if input and percentage buttons should be disabled
  const isInputDisabled = isWithdrawed || withdrawTx.txState === 'submitted';

  return (
    <StyledCard>
      <Box
        p={0}
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, max-content)',
          alignItems: 'center',
          gap: 1,
          '@container sky-page (min-width: 500px)': { gridTemplateColumns: 'max-content max-content' }
        }}
      >
        <Typography variant="body2" sx={{ gridColumn: '1 / -1', mb: 1, typography: 'overline', color: 'text.secondary' }}>
          <FormattedMessage id="form.howMuchUsdsWithdraw" />
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <StyledTextField
            slotProps={{
              htmlInput: {
                lang: 'en',
                inputMode: 'decimal',
                'aria-label': intl.formatMessage({ id: 'a11y.amountUsdsWithdraw' }),
                'aria-describedby': 'savings-withdraw-balance'
              }
            }}
            fullWidth
            type="number"
            placeholder={intl.formatMessage({ id: 'form.enterAmountPlaceholder' })}
            value={amount}
            disabled={isInputDisabled}
            onChange={handleAmountChange}
            helperText={getAmountHelperText()}
            error={Boolean(getAmountHelperText())}
          />

          <Box
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'center',
              flexShrink: 0
            }}
          >
            <UsdsLogo width="24" height="24" aria-hidden />
            <Typography>USDS</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'contents' }}>
          <Box sx={{ gridColumn: '1 / -1', order: 1, mt: 1, contain: 'inline-size' }}>
            <Typography
              variant="body2"
              color="textPrimary"
              sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}
              id="savings-withdraw-balance"
            >
              {savingsBalance === undefined ? '—' : formatBalance(savingsBalance)} USDS
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, justifySelf: 'start' }}>
            <PercentButton
              onClick={() => handlePercentClick(25)}
              disabled={isInputDisabled}
              aria-label={intl.formatMessage({ id: 'a11y.setPercent' }, { percent: 25 })}
            >
              25%
            </PercentButton>
            <PercentButton
              onClick={() => handlePercentClick(50)}
              disabled={isInputDisabled}
              aria-label={intl.formatMessage({ id: 'a11y.setPercent' }, { percent: 50 })}
            >
              50%
            </PercentButton>
            <PercentButton
              onClick={() => handlePercentClick(100)}
              disabled={isInputDisabled}
              aria-label={intl.formatMessage({ id: 'a11y.setPercent' }, { percent: 100 })}
            >
              100%
            </PercentButton>
          </Box>
        </Box>
      </Box>
      <Box>
        <Button variant="contained" color="primary" fullWidth sx={{ mt: 2 }} disabled={isButtonDisabled()} onClick={handleMainButtonClick}>
          {getButtonText()}
        </Button>
        <StatusLive message={getButtonText()} />
      </Box>
    </StyledCard>
  );
};

export default Withdraw;
