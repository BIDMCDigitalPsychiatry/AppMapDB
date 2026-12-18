import { publicUrl } from '../helpers';

/*
 * The app's four tabs. Browse is the website's existing /Apps page, so every "back to results" and
 * filter link in the shared pages already points at it.
 */
export type NativeTab = 'find' | 'browse' | 'saved' | 'more';

export const tabPaths: Record<NativeTab, string> = {
  find: publicUrl('/Find'),
  browse: publicUrl('/Apps'),
  saved: publicUrl('/Saved'),
  more: publicUrl('/More')
};

// The tab a path belongs to, or undefined for pages opened from a tab (an app's page, a topic page...).
export const tabForPath = (pathname: string): NativeTab | undefined =>
  (Object.keys(tabPaths) as NativeTab[]).find(tab => tabPaths[tab].toLowerCase() === (pathname ?? '').toLowerCase());

// How many pages the user has opened since the app started: >0 means "back" has somewhere to go.
// Kept by NativeApp from the router's history events (PUSH adds one, POP removes one).
let depth = 0;
export const navDepth = () => depth;
export const setNavDepth = (value: number) => {
  depth = Math.max(0, value);
};
