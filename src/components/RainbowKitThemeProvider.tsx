import { ReactNode } from 'react';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { piRainbowTheme } from '@cp0x/pi-ui/rainbowkit';

interface RainbowKitThemeProviderProps {
  children: ReactNode;
}

const RainbowKitThemeProvider = ({ children }: RainbowKitThemeProviderProps) => {
  return (
    <RainbowKitProvider theme={piRainbowTheme} modalSize="compact">
      {children}
    </RainbowKitProvider>
  );
};

export default RainbowKitThemeProvider;
