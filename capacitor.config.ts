import type { CapacitorConfig } from '@capacitor/cli';

/*
 * The MIND Apps iOS and Android apps (Capacitor). They run this same React app, built with
 * `pnpm build:native` into build-native/ and bundled inside the app, so the app works without
 * loading mindapps.org.
 *
 * appId is permanent once the app is published in either store: never change it.
 */
const config: CapacitorConfig = {
  appId: 'org.mindapps.app',
  appName: 'MIND Apps',
  webDir: 'build-native',
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#ffffff',
      showSpinner: false
    }
  }
};

export default config;
