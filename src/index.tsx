import { createRoot } from 'react-dom/client';
import { refreshAllowances } from 'hooks/useAllowanceCheck';
import { Provider } from 'react-redux';
import App from 'App';
import { store } from 'store';
import * as serviceWorker from 'serviceWorker';
import reportWebVitals from 'reportWebVitals';
import { ConfigProvider } from 'contexts/ConfigContext';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { Buffer } from 'buffer';
import RainbowKitThemeProvider from 'components/RainbowKitThemeProvider';

import 'assets/scss/style.scss';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@rainbow-me/rainbowkit/styles.css';
import '@cp0x/pi-ui/style.css';
import './index.css';
import { createWagmiConfig } from './wagmi-config';

globalThis.Buffer = Buffer;
// A receipt advances the allowance generation. Refetch other active data
// without starting a second request for the previous generation.
const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({
    onSuccess: (_data, query) => {
      if (query.queryKey[0] === 'waitForTransactionReceipt' && query.state.dataUpdateCount === 1) {
        refreshAllowances();
        void queryClient.invalidateQueries({
          predicate: ({ queryKey: [name, params] }) => {
            if (name === 'waitForTransactionReceipt') return false;
            if (name !== 'readContract') return true;
            const key = (params as { scopeKey?: string } | undefined)?.scopeKey;
            return !key?.startsWith('allowance:');
          }
        });
      }
    }
  })
});

async function init() {
  try {
    const wagmiConfig = await createWagmiConfig();

    const container = document.getElementById('root');
    const root = createRoot(container!);

    root.render(
      <Provider store={store}>
        <ConfigProvider>
          <WagmiProvider reconnectOnMount={false} config={wagmiConfig}>
            <QueryClientProvider client={queryClient}>
              <RainbowKitThemeProvider>
                <App />
              </RainbowKitThemeProvider>
            </QueryClientProvider>
          </WagmiProvider>
        </ConfigProvider>
      </Provider>
    );
  } catch (err) {
    console.error('Failed to start app:', err);
  }
}

init();

serviceWorker.unregister();
reportWebVitals();
