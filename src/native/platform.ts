import { Capacitor } from '@capacitor/core';

/*
 * True only inside the MIND Apps iOS/Android store apps (Capacitor). Always false on mindapps.org and
 * the PWA, so every `isNativeApp()` branch leaves the website exactly as it was.
 */
export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

// The iPhone/iPad app. Apple's review (guideline 2.3.10) rejects apps that show other mobile platforms, so
// the iOS app leaves out Android and Google Play: the Android store buttons, filter and quiz answer.
export const isIosApp = (): boolean => Capacitor.getPlatform() === 'ios';

// Platform names an app can be filtered by or opened on, in this build ('Android' left out in the iOS app).
export const visiblePlatforms = <T extends string>(platforms: T[]): T[] => (isIosApp() ? platforms.filter(p => p !== 'Android') : platforms);

// The app draws edge to edge (under the status bar and the iPhone home indicator); the native layout pads
// itself with env(safe-area-inset-*), which only reports real values with viewport-fit=cover. Set here at
// runtime rather than in index.html so the website's viewport stays untouched.
export function initNativeViewport() {
  if (!isNativeApp()) return;
  const meta = document.querySelector('meta[name="viewport"]');
  const content = meta?.getAttribute('content') ?? 'width=device-width, initial-scale=1';
  if (meta && !/viewport-fit/.test(content)) meta.setAttribute('content', `${content}, viewport-fit=cover`);
  document.documentElement.classList.add('native-app');
}
