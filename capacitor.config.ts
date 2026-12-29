import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.driveos.dashboard',
  appName: 'DRIVE OS',
  webDir: 'dist',
  backgroundColor: '#000000',
  ios: { contentInset: 'never', backgroundColor: '#000000' },
  android: { backgroundColor: '#000000' },
  plugins: {
    SplashScreen: { launchAutoHide: false, backgroundColor: '#000000', showSpinner: false },
  },
};

export default config;
