import type { CapacitorConfig } from '@capacitor/cli';

const otaUrl = process.env.CAP_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: 'com.starvanguard.app',
  appName: 'STAR VANGUARD',
  webDir: 'dist',
  backgroundColor: '#070614',
  android: {
    backgroundColor: '#070614',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  server: otaUrl
    ? {
        url: otaUrl,
        cleartext: false,
        androidScheme: 'https',
      }
    : {
        androidScheme: 'https',
      },
};

export default config;
