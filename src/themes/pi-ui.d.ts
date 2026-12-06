// TypeScript's legacy Node resolution does not follow package export maps.
declare module '@cp0x/pi-ui/mui' {
  export { createPiTheme } from '@cp0x/pi-ui/dist/mui';
}

declare module '@cp0x/pi-ui/rainbowkit' {
  export { piRainbowTheme } from '@cp0x/pi-ui/dist/rainbowkit';
}
