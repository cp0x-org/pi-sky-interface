import '@mui/material/styles';
import type { CustomShadowProps } from '../default-theme';

declare module '@mui/material/styles' {
  export interface ThemeOptions {
    customShadows?: CustomShadowProps;
    customization?: TypographyOptions | ((palette: Palette) => TypographyOptions);
    darkTextSecondary?: string;
    textDark?: string;
    darkTextPrimary?: string;
    grey500?: string;
  }
  interface Theme {
    customShadows: CustomShadowProps;
    customization: Typography;
    darkTextSecondary: string;
    textDark: string;
    grey500: string;
    darkTextPrimary: string;
  }
}
