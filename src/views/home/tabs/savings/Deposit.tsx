import { Box, Typography, Button } from '@mui/material';
import { FC, useState, useCallback, useEffect, useRef } from 'react';
import { ReactComponent as UsdsLogo } from 'assets/images/sky/usds.svg';
import { useAccount } from 'wagmi';
import { usdsContractConfig } from 'config/abi/Usds';
import { savingsUsdsContractConfig } from 'config/abi/SavingsUsds';
import { formatEther, parseEther } from 'viem';
import { useConfigChainId } from 'hooks/useConfigChainId';
import { StyledCard } from 'components/StyledCard';
import { StyledTextField } from 'components/StyledTextField';
import { PercentButton } from 'components/PercentButton';
import { formatBalance, percentOfWei } from 'utils/exactAmount';
import { dispatchError, dispatchSuccess } from 'utils/snackbar';
import { useAllowanceTransaction } from 'hooks/useAllowanceTransaction';
import { useAllowanceCheck } from 'hooks/useAllowanceCheck';
import { useDebounce } from 'hooks/useDebounce';
import StatusLive from 'components/StatusLive';
import { FormattedMessage, useIntl } from 'react-intl';

interface Props {
  userBalance?: bigint;
}

const Deposit: FC<Props> = ({ userBalance }) => {
  const intl = useIntl();
  const [amount, setAmount] = useState<string>('');
  // Create a debounced version of amount that updates 500ms after amount changes
  const debouncedAmount = useDebounce(amount, 500);
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;
  const { config: skyConfig, chainId } = useConfigChainId();

  let amountToCheck: bigint | null = null;
  try {
    if (debouncedAmount) amountToCheck = parseEther(debouncedAmount);
  } catch {
    // An incomplete edit cannot authorize a transaction.
  }
  const { allowanceChecking, allowanceError, isApproved, ready, refetchAllowance, scopeKey } = useAllowanceCheck({
    owner: address,
    token: skyConfig.contracts.USDS,
    spender: skyConfig.contracts.SavingsUSDS,
    chainId,
    input: amount,
    settled: debouncedAmount,
    amount: amountToCheck
  });

  const settled = amount === debouncedAmount;
  const approveTx = useAllowanceTransaction(scopeKey, chainId, settled);
  const depositTx = useAllowanceTransaction(scopeKey, chainId, settled);
  const isDeposited = depositTx.txState === 'confirmed';
  const pending = approveTx.txState === 'submitted' ? approveTx : depositTx.txState === 'submitted' ? depositTx : undefined;
  const check = pending?.checkReceipt;

  // Handle percentage button clicks
  const handlePercentClick = useCallback(
    (percent: number) => {
      if (!userBalance) return;

      setAmount(formatEther(percentOfWei(userBalance, percent)));
    },
    [userBalance]
  );

  const confirmedApproval = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (approveTx.txState === 'error') {
      dispatchError(intl.formatMessage({ id: 'tx.usdsApproveFailed' }));
    } else if (approveTx.txHash && approveTx.isTxConfirmed && confirmedApproval.current !== approveTx.txHash) {
      confirmedApproval.current = approveTx.txHash;
      dispatchSuccess(intl.formatMessage({ id: 'tx.usdsApproved' }));
    }
  }, [approveTx.txState, approveTx.isTxConfirmed, approveTx.txHash, intl]);

  const confirmedAction = useRef<string | undefined>(undefined);
  const completed = isDeposited;
  useEffect(() => {
    if (depositTx.txState === 'confirmed') {
      if (depositTx.txHash && confirmedAction.current === depositTx.txHash) return;
      confirmedAction.current = depositTx.txHash;
      dispatchSuccess(intl.formatMessage({ id: 'tx.usdsDeposited' }));
    } else if (depositTx.txState === 'error') {
      dispatchError(intl.formatMessage({ id: 'tx.depositFailed' }));
    }
  }, [depositTx.txState, depositTx.txHash, intl]);

  // Reset transaction states
  const resetTransactionStates = useCallback(() => {
    approveTx.resetTx();
    depositTx.resetTx();
  }, [approveTx, depositTx]);

  // Handle amount change
  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setAmount(value);

      if (approveTx.txState === 'error' || depositTx.txState === 'error') {
        resetTransactionStates();
      }
    },
    [approveTx.txState, depositTx.txState, resetTransactionStates]
  );

  // Handle main button click
  const handleMainButtonClick = useCallback(async () => {
    if (!amount || !ready) {
      console.log('Current allowance or amount unavailable');
      return;
    }

    // Reset error states if trying again
    resetTransactionStates();

    const amountInWei = parseEther(amount);
    console.log('Attempting transaction with amount:', amount, 'Wei:', amountInWei.toString());
    console.log('Current states - Approved:', isApproved);

    try {
      // Step 1: Approve tokens if not already approved
      if (!isApproved) {
        console.log('Initiating approve transaction...');
        await approveTx.writeContract({
          ...usdsContractConfig,
          address: skyConfig.contracts.USDS,
          functionName: 'approve',
          args: [skyConfig.contracts.SavingsUSDS, BigInt(amountInWei)]
        });
      }
      // Step 2: Deposit tokens if approved but not yet deposited
      else if (isApproved && !isDeposited) {
        console.log('Initiating deposit transaction...');
        await depositTx.writeContract({
          ...savingsUsdsContractConfig,
          address: skyConfig.contracts.SavingsUSDS,
          functionName: 'deposit',
          args: [BigInt(amountInWei), address as `0x${string}`, 1]
        });
      }
    } catch (error) {
      console.error('Transaction failed:', error);
      if (!isApproved) {
        dispatchError(intl.formatMessage({ id: 'tx.failedApproveUsds' }));
      } else {
        dispatchError(intl.formatMessage({ id: 'tx.failedDepositUsds' }));
      }
    }
  }, [
    amount,
    ready,
    isApproved,
    isDeposited,
    approveTx,
    depositTx,
    skyConfig.contracts.USDS,
    skyConfig.contracts.SavingsUSDS,
    address,
    resetTransactionStates,
    intl
  ]);

  // Compute button text based on transaction states
  const getButtonText = useCallback(() => {
    if (completed) return intl.formatMessage({ id: 'btn.success' });
    if (allowanceError) return intl.formatMessage({ id: 'common.retryAllowance', defaultMessage: 'Retry allowance check' });
    // Show checking status when amount is being debounced
    if (allowanceChecking) {
      return intl.formatMessage({ id: 'btn.checkingAllowance' });
    }

    if (!amount) {
      return intl.formatMessage({ id: 'btn.enterAmount' });
    }

    if (!isApproved) {
      if (approveTx.txHash && !approveTx.isTxConfirmed) {
        return intl.formatMessage({ id: 'btn.approvingUsds' });
      }
      if (approveTx.txState === 'error') {
        return intl.formatMessage({ id: 'btn.approvalFailedTryAgain' });
      }
      return intl.formatMessage({ id: 'btn.approveUsds' });
    }

    if (!isDeposited) {
      if (depositTx.txHash && !depositTx.isTxConfirmed) {
        return intl.formatMessage({ id: 'btn.depositingUsds' });
      }
      if (depositTx.txState === 'error') {
        return intl.formatMessage({ id: 'btn.depositFailedTryAgain' });
      }
      return intl.formatMessage({ id: 'btn.supplyUsds' });
    }

    return intl.formatMessage({ id: 'btn.success' });
  }, [
    amount,
    isApproved,
    isDeposited,
    completed,
    allowanceError,
    allowanceChecking,
    approveTx.txHash,
    approveTx.isTxConfirmed,
    approveTx.txState,
    depositTx.txHash,
    depositTx.isTxConfirmed,
    depositTx.txState,
    intl
  ]);

  // Determine if button should be disabled
  const isButtonDisabled = useCallback(() => {
    if (!amount) return true;

    try {
      const balance = userBalance;
      if (balance === undefined || parseEther(amount) > balance) return true;
    } catch {
      return true;
    }

    // Disable during allowance checking (debounce period)
    if (allowanceChecking) return true;

    // Disable during transactions
    if (approveTx.txState === 'submitted' || depositTx.txState === 'submitted') return true;
    if (approveTx.txHash && !approveTx.isTxConfirmed) return true;
    if (depositTx.txHash && !depositTx.isTxConfirmed) return true;

    // Disable when completed
    return isDeposited;
  }, [
    amount,
    userBalance,
    allowanceChecking,
    approveTx.txState,
    depositTx.txState,
    approveTx.txHash,
    approveTx.isTxConfirmed,
    depositTx.txHash,
    depositTx.isTxConfirmed,
    isDeposited
  ]);

  const getAmountHelperText = () => {
    if (!amount || userBalance === undefined || isDeposited) return undefined;

    try {
      return parseEther(amount) > userBalance ? intl.formatMessage({ id: 'form.amountExceedsBalance' }) : undefined;
    } catch {
      return undefined;
    }
  };

  // Determine if input and percentage buttons should be disabled
  const isInputDisabled = isDeposited || approveTx.txState === 'submitted' || depositTx.txState === 'submitted';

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
          <FormattedMessage id="form.howMuchUsdsSupply" />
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
                'aria-label': intl.formatMessage({ id: 'a11y.amountUsdsSupply' }),
                'aria-describedby': 'savings-deposit-balance'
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
              id="savings-deposit-balance"
            >
              {userBalance === undefined ? '—' : formatBalance(userBalance)} USDS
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
        <Button
          variant="contained"
          color="primary"
          fullWidth
          sx={{ mt: 2 }}
          disabled={pending ? !check : completed || (!allowanceError && (!ready || isButtonDisabled()))}
          onClick={pending ? check : allowanceError ? () => void refetchAllowance() : handleMainButtonClick}
        >
          {pending
            ? intl.formatMessage({ id: check ? 'common.checkReceipt' : pending.txHash ? 'common.waitReceipt' : 'common.walletPrompt' })
            : getButtonText()}
        </Button>
        {pending?.txHash && (
          <Typography component="code" variant="caption" sx={{ display: 'block', overflowWrap: 'anywhere' }}>
            {pending.txHash}
          </Typography>
        )}
        <StatusLive
          message={
            pending
              ? intl.formatMessage({ id: check ? 'common.checkReceipt' : pending.txHash ? 'common.waitReceipt' : 'common.walletPrompt' })
              : getButtonText()
          }
        />
      </Box>
    </StyledCard>
  );
};

export default Deposit;
