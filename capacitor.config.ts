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
    },
    // Live updates (src/native/liveUpdate.ts): new web bundles come from mindapps.org/native-updates/, which
    // the master deploy publishes. Self-hosted: nothing is sent to Capgo's servers (no update checks, channel
    // or stats calls), and the app itself decides when to download.
    CapacitorUpdater: {
      autoUpdate: false,
      updateUrl: '',
      channelUrl: '',
      statsUrl: '',
      appReadyTimeout: 10000, // a bundle that doesn't start within 10 s is rolled back
      resetWhenUpdate: true, // a store update starts from the bundle it ships with
      autoDeleteFailed: true,
      autoDeletePrevious: true
    }
  }
};

export default config;
