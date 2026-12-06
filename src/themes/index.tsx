import { useMemo, type ReactNode } from 'react';
import { createPiTheme } from '@cp0x/pi-ui/mui';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import useConfig from 'hooks/useConfig';

interface Props {
  children: ReactNode;
}

export default function ThemeCustomization({ children }: Props) {
  const { themeDirection } = useConfig();
  const theme = useMemo(() => createPiTheme({ direction: themeDirection }), [themeDirection]);

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
