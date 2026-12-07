import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useIntl } from 'react-intl';

interface ConnectButtonCustomProps {
  showBalance?: boolean;
  chainStatus?: 'full' | 'icon' | 'name' | 'none';
  accountStatus?: 'full' | 'avatar' | 'address' | 'none';
  label?: string;
}

const ConnectButtonCustom = ({ showBalance = false, chainStatus = 'icon', accountStatus = 'full', label }: ConnectButtonCustomProps) => {
  const intl = useIntl();

  return (
    <ConnectButton chainStatus={chainStatus} showBalance={showBalance} label={label ?? intl.formatMessage({ id: 'wallet.connect' })} />
  );
};

export default ConnectButtonCustom;
