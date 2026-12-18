import { App as CapacitorApp } from '@capacitor/app';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { isNativeApp } from './platform';

/*
 * Live updates for the store apps: changes to the web code reach phones without a new store release.
 *
 * Every deploy of master (.github/workflows/production.yml) also builds the app's web bundle, zips it and
 * publishes it next to the website:
 *   https://mindapps.org/native-updates/latest.json   { version, url, checksum, minNativeBuild }
 *   https://mindapps.org/native-updates/<version>.zip
 * The app checks latest.json at launch and whenever it comes back to the foreground. A newer bundle is
 * downloaded in the background, verified (SHA-256) and switched to the next time the app is closed or
 * put in the background, so nobody's screen reloads under them. If a new bundle fails to start, the plugin
 * rolls back to the previous one (notifyAppReady below must run within capacitor.config's appReadyTimeout).
 *
 * minNativeBuild guards native changes: a bundle that needs native code a phone doesn't have yet (a new
 * plugin, say) is skipped until that phone installs the store update with it. native-version.json:
 *   build                   the store build number: +1 for every store release (release.yml)
 *   minBuildForLiveUpdates  set it to that new build when the release adds native code the web code needs;
 *                           leave it otherwise, so older store builds keep getting live updates
 * Store builds report "<build>.<run>" (iOS) or build*1000+run (Android) so every upload is unique; see
 * nativeBuildNumber below.
 *
 * Self-hosted, with the plugin's own update/stats calls to Capgo turned off (capacitor.config.ts).
 */

export const UPDATES_URL = 'https://mindapps.org/native-updates/latest.json';
const CHECK_EVERY_MS = 30 * 60 * 1000; // on resume, at most every 30 minutes

// This bundle's version: the commit the deploy built it from. Empty in local builds.
export const WEB_VERSION: string = process.env.REACT_APP_WEB_VERSION ?? '';

export type LatestBundle = { version: string; url: string; checksum: string; minNativeBuild: number };

// The native-version.json build a phone runs, from what the OS reports: "3.57" (iOS) → 3, 3057 (Android
// release, build*1000 + run) → 3, 3 (local builds) → 3.
export function nativeBuildNumber(reported: string): number {
  const text = String(reported ?? '').trim();
  if (text.includes('.')) return parseInt(text, 10);
  const n = parseInt(text, 10);
  return n >= 1000 ? Math.floor(n / 1000) : n;
}

// Whether the published bundle should replace the running one on a phone with this native build.
export function shouldUpdate(latest: Partial<LatestBundle> | null | undefined, running: string, nativeBuild: number): latest is LatestBundle {
  if (!running) return false; // a local/dev build: never swap it for a published one
  if (!latest?.version || !latest.url || !latest.checksum) return false;
  if (!/^https:\/\//.test(latest.url)) return false;
  if (latest.version === running) return false;
  return Number.isFinite(nativeBuild) && nativeBuild >= (Number(latest.minNativeBuild) || 0);
}

let lastCheck = 0;
let pending: string | null = null; // a version already downloaded and queued for next launch

async function checkForUpdate() {
  lastCheck = Date.now();
  try {
    const response = await fetch(UPDATES_URL, { cache: 'no-store' });
    if (!response.ok) return;
    const latest = await response.json();
    const info = await CapacitorApp.getInfo();
    if (!shouldUpdate(latest, WEB_VERSION, nativeBuildNumber(info.build))) return;
    if (pending === latest.version) return;
    const bundle = await CapacitorUpdater.download({ url: latest.url, version: latest.version, checksum: latest.checksum });
    await CapacitorUpdater.next({ id: bundle.id }); // applied when the app next goes to the background
    pending = latest.version;
  } catch {
    // Offline, or the update server is unreachable: try again on the next launch/resume.
  }
}

export function initLiveUpdates() {
  if (!isNativeApp()) return;
  // Tell the plugin this bundle started fine, so it isn't rolled back.
  CapacitorUpdater.notifyAppReady().catch(() => undefined);
  checkForUpdate();
  CapacitorApp.addListener('resume', () => {
    if (Date.now() - lastCheck > CHECK_EVERY_MS) checkForUpdate();
  });
}
