/*
 * Google Analytics events (GA4 property "mindapps.org"). index.html loads the tag on the production
 * hostnames only; everywhere else window.gtag is missing and these calls do nothing.
 *
 * Events (mark the first three as key events in GA4 → Admin → Key events):
 *   store_link_click     a visitor opened an app's App Store / Google Play / website link
 *                        params: platform (iOS | Android | Web), app_name, link_location (library | app_page)
 *   suggest_app_submit   a Suggest an App form was sent. params: relationship (developer | recommender)
 *   pwa_install          the browser reports the site was installed to the home screen (Android/desktop
 *                        Chrome; iOS doesn't report installs — see pwa_installed_launch)
 *   pwa_installed_launch the installed PWA was opened (it starts with ?installed=1)
 *
 * Internal traffic: once anyone signs in on a device (admins, raters), that device is marked internal
 * from then on, and every hit carries traffic_type=internal. The GA4 "Internal Traffic" data filter
 * drops those hits, so staff and rater browsing doesn't count as visitors.
 */

const INTERNAL_KEY = 'mindapps-internal-device';

const gtag = (...args: any[]) => {
  try {
    (window as any).gtag?.(...args);
  } catch {
    /* analytics must never break the site */
  }
};

export const track = (name: string, params: Record<string, any> = {}) => gtag('event', name, params);

export type LinkLocation = 'library' | 'app_page';

export const trackStoreClick = (platform: string, appName: string | undefined, location: LinkLocation) =>
  track('store_link_click', { platform, app_name: appName || '(unknown)', link_location: location });

export const trackSuggestSubmit = (relationship?: string) => track('suggest_app_submit', { relationship: relationship || '(unknown)' });

const isInternalDevice = () => {
  try {
    return window.localStorage.getItem(INTERNAL_KEY) === '1';
  } catch {
    return false;
  }
};

const applyInternal = () => gtag('set', { traffic_type: 'internal' });

// Called when a user signs in. Marks the device so later visits (signed out too) stay internal.
export const markInternalDevice = () => {
  try {
    window.localStorage.setItem(INTERNAL_KEY, '1');
  } catch {
    /* storage blocked: still applies to this page view */
  }
  applyInternal();
};

// Runs once at startup.
export const initAnalyticsEvents = () => {
  if (isInternalDevice()) applyInternal();
  window.addEventListener('appinstalled', () => track('pwa_install'));
  try {
    if (new URLSearchParams(window.location.search).get('installed') === '1') track('pwa_installed_launch');
  } catch {
    /* ignore */
  }
};
