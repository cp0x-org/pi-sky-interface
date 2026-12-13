import { FC, useState, useCallback, useEffect, useRef } from 'react';
import { Box, Typography, Button, Alert } from '@mui/material';
import { ReactComponent as UsdsLogo } from 'assets/images/sky/usds.svg';
import { useAccount } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { usdsContractConfig } from 'config/abi/Usds';
import { dispatchSuccess, dispatchError } from 'utils/snackbar';
import { useConfigChainId } from 'hooks/useConfigChainId';
import { formatBalance, percentOfWei } from 'utils/exactAmount';
import { StyledCard } from 'components/StyledCard';
import { StyledTextField } from 'components/StyledTextField';
import { PercentButton } from 'components/PercentButton';
import { useAllowanceTransaction } from 'hooks/useAllowanceTransaction';
import { useAllowanceCheck } from 'hooks/useAllowanceCheck';
import { useDebounce } from 'hooks/useDebounce';
import { stUsdsContractConfig } from 'config/abi/StUsds';
import StatusLive from 'components/StatusLive';
import { FormattedMessage, useIntl } from 'react-intl';

interface Props {
  userBalance?: bigint;
  depositCapacity?: bigint;
  rewardAddress?: string;
}

const Stake: FC<Props> = ({ userBalance, depositCapacity, rewardAddress = '' }) => {
  const intl = useIntl();
  const [amount, setAmount] = useState<string>('');
  // Create a debounced version of amount that updates 500ms after amount changes
  const debouncedAmount = useDebounce(amount, 500);
  const { config: skyConfig, chainId } = useConfigChainId();
  const account = useAccount();
  const address = account.address as `0x${string}` | undefined;

  let amountToCheck: bigint | null = null;
  try {
    if (debouncedAmount) amountToCheck = parseEther(debouncedAmount);
  } catch {
    // An incomplete edit cannot authorize a transaction.
  }
  const { allowanceChecking, allowanceError, isApproved, ready, refetchAllowance, scopeKey } = useAllowanceCheck({
    owner: address,
    token: skyConfig.contracts.USDS,
    spender: rewardAddress,
    chainId,
    input: amount,
    settled: debouncedAmount,
    amount: amountToCheck
  });

  const settled = amount === debouncedAmount;
  const approveTx = useAllowanceTransaction(scopeKey, chainId, settled);
  const stakeTx = useAllowanceTransaction(scopeKey, chainId, settled);
  const isDeposited = stakeTx.txState === 'confirmed';
  const pending = approveTx.txState === 'submitted' ? approveTx : stakeTx.txState === 'submitted' ? stakeTx : undefined;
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
    if (stakeTx.txState === 'confirmed') {
      if (stakeTx.txHash && confirmedAction.current === stakeTx.txHash) return;
      confirmedAction.current = stakeTx.txHash;
      dispatchSuccess(intl.formatMessage({ id: 'tx.usdsStaked' }));
    } else if (stakeTx.txState === 'error') {
      dispatchError(intl.formatMessage({ id: 'tx.depositFailed' }));
    }
  }, [stakeTx.txState, stakeTx.txHash, intl]);

  // Reset transaction states
  const resetTransactionStates = useCallback(() => {
    approveTx.resetTx();
    stakeTx.resetTx();
  }, [approveTx, stakeTx]);

  // Handle amount change
  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setAmount(value);

      if (approveTx.txState === 'error' || stakeTx.txState === 'error') {
        resetTransactionStates();
      }
    },
    [approveTx.txState, stakeTx.txState, resetTransactionStates]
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
          args: [rewardAddress as `0x${string}`, BigInt(amountInWei)]
        });
      }
      // Step 2: Stake tokens if approved but not yet deposited
      else if (isApproved && !isDeposited) {
        console.log('Initiating stake transaction...');
        await stakeTx.writeContract({
          ...stUsdsContractConfig,
          address: rewardAddress as `0x${string}`,
          functionName: 'deposit',
          args: [BigInt(amountInWei), address as `0x${string}`, 1]
        });
      }
    } catch (error) {
      console.error('Transaction failed:', error);
      if (!isApproved) {
        dispatchError(intl.formatMessage({ id: 'tx.failedApproveUsds' }));
      } else {
        dispatchError(intl.formatMessage({ id: 'tx.failedStakeUsds' }));
      }
    }
  }, [
    amount,
    ready,
    isApproved,
    isDeposited,
    approveTx,
    stakeTx,
    address,
    rewardAddress,
    skyConfig.contracts.USDS,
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
      if (stakeTx.txHash && !stakeTx.isTxConfirmed) {
        return intl.formatMessage({ id: 'btn.stakingUsds' });
      }
      if (stakeTx.txState === 'error') {
        return intl.formatMessage({ id: 'btn.stakingFailedTryAgain' });
      }
      return intl.formatMessage({ id: 'btn.stakeUsds' });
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
    stakeTx.txHash,
    stakeTx.isTxConfirmed,
    stakeTx.txState,
    intl
  ]);

  // Determine if button should be disabled
  const isButtonDisabled = useCallback(() => {
    if (!amount) return true;

    try {
      const amountInWei = parseEther(amount);
      if (userBalance === undefined || amountInWei > userBalance) return true;
      if (depositCapacity === undefined || depositCapacity === 0n || amountInWei > depositCapacity) return true;
    } catch {
      return true;
    }

    // Disable during allowance checking (debounce period)
    if (allowanceChecking) return true;

    // Disable during transactions
    if (approveTx.txState === 'submitted' || stakeTx.txState === 'submitted') return true;
    if (approveTx.txHash && !approveTx.isTxConfirmed) return true;
    if (stakeTx.txHash && !stakeTx.isTxConfirmed) return true;

    // Disable when completed
    return isDeposited;
  }, [
    amount,
    userBalance,
    depositCapacity,
    allowanceChecking,
    approveTx.txState,
    stakeTx.txState,
    approveTx.txHash,
    approveTx.isTxConfirmed,
    stakeTx.txHash,
    stakeTx.isTxConfirmed,
    isDeposited
  ]);

  const getAmountHelperText = () => {
    if (isDeposited) return undefined;
    if (depositCapacity === 0n) return intl.formatMessage({ id: 'expert.capacityReached' });
    if (!amount) return undefined;

    try {
      const amountInWei = parseEther(amount);
      if (userBalance !== undefined && amountInWei > userBalance) return intl.formatMessage({ id: 'form.amountExceedsBalance' });
      if (depositCapacity !== undefined && amountInWei > depositCapacity) {
        return intl.formatMessage({ id: 'expert.exceedsCapacity' }, { max: formatBalance(depositCapacity) });
      }
    } catch {
      return undefined;
    }

    return undefined;
  };

  // Determine if input and percentage buttons should be disabled
  const isInputDisabled = isDeposited || approveTx.txState === 'submitted' || stakeTx.txState === 'submitted';

  return (
    <StyledCard>
      <Box p={0}>
        <Typography variant="body2" sx={{ mb: 2, typography: 'overline', color: 'text.secondary' }}>
          <FormattedMessage id="form.howMuchUsdsSupply" />
        </Typography>

        {/* Amount input field */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <StyledTextField
            slotProps={{
              htmlInput: {
                lang: 'en',
                inputMode: 'decimal',
                'aria-label': intl.formatMessage({ id: 'a11y.amountUsdsSupply' }),
                'aria-describedby': 'expert-stake-balance'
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

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <UsdsLogo width="24" height="24" aria-hidden />
            <Typography>USDS</Typography>
          </Box>
        </Box>

        {/* Balance and percentage buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="textPrimary" sx={{ color: 'text.secondary' }} id="expert-stake-balance">
              {userBalance === undefined ? '—' : formatBalance(userBalance)} USDS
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

      {/* Action button */}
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
      <Alert severity="warning" sx={{ mt: 2 }}>
        <FormattedMessage id="expert.stakeWarning" />
      </Alert>
    </StyledCard>
  );
};

export default Stake;
