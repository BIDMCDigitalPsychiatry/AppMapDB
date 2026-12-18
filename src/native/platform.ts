import { Capacitor } from '@capacitor/core';

/*
 * True only inside the MIND Apps iOS/Android store apps (Capacitor). Always false on mindapps.org and
 * the PWA, so every `isNativeApp()` branch leaves the website exactly as it was.
 */
export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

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
