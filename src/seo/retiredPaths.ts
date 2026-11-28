/*
 * Keeps old app addresses working for search engines after an app is renamed.
 *
 * An app's address is /apps/<name-slug>-<id>. The site itself ignores the name part (src/appUrl.ts), so
 * people following an old link still reach the app. But GitHub Pages only answers 200 for addresses that
 * have a file, and a rename changes the file name, so the old address answered 404 to Google and the
 * page's search history was lost.
 *
 * The fix: every build publishes /app-paths.json, the list of every app slug the site has ever
 * published. The next build downloads it (plus the live sitemap.xml, which seeds the list on the first
 * run), and for each old slug whose id now belongs to a differently-named app, writes a small page that
 * redirects to the current address (canonical link + instant refresh, which Google treats as a
 * permanent redirect). The list only ever grows, so a slug is redirected for as long as its app exists.
 *
 * Kept free of Node/browser APIs so it can be unit-tested; scripts/seo/generate.ts does the I/O.
 */
import { SHORT_ID_LENGTH } from '../appUrl';

export const PATH_HISTORY_FILE = 'app-paths.json';

// Old addresses Search Console reported as 404 (2026-11-28) from renames before the history file
// existed. Listing them once is enough: from the next build on they live in app-paths.json.
export const KNOWN_RETIRED_SLUGS = [
  'adhd-test-science-based-and-fun-721f6cba',
  'act-icoach-acceptance-commitm-6c13c6e1',
  'brainwave-37-binaural-seriestm-2433398f',
  'recoverysky-aa-meetings-e11dc489'
];

// A slug as appSlug() produces it. Anything else from the downloaded files is ignored, which also keeps
// remote data from choosing where files are written.
const SLUG = new RegExp(`^[a-z0-9]+(?:-[a-z0-9]+)*-([0-9a-f]{${SHORT_ID_LENGTH}})$`);

export const isAppSlug = (slug: string) => SLUG.test(slug);
export const slugShortId = (slug: string) => SLUG.exec(slug)?.[1] ?? '';

// Slugs listed in a previous build's app-paths.json. Tolerates a missing or malformed file.
export const parsePathHistory = (json: string | null | undefined): string[] => {
  if (!json) return [];
  try {
    const slugs = JSON.parse(json)?.slugs;
    return Array.isArray(slugs) ? slugs.filter(s => typeof s === 'string' && isAppSlug(s)) : [];
  } catch {
    return [];
  }
};

// App slugs in a sitemap.xml (English, /fr/ and /de/ addresses all use the same slug).
export const parseSitemapSlugs = (xml: string | null | undefined): string[] => {
  const slugs = new Set<string>();
  const re = /\/apps\/([a-z0-9-]+)(?=["<\s])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(xml ?? '')))) if (isAppSlug(m[1])) slugs.add(m[1]);
  return Array.from(slugs);
};

export const serializePathHistory = (slugs: Iterable<string>, now = new Date()) =>
  JSON.stringify({ updated: now.toISOString(), slugs: Array.from(new Set(slugs)).filter(isAppSlug).sort() }, null, 0) + '\n';

/*
 * Old slugs to redirect: those whose id belongs to a current app under a different slug. `current` maps
 * each current app's short id to its current slug. Slugs of apps that are no longer listed are skipped
 * (they stay in the history, so the redirect comes back if the app is listed again).
 */
export const retiredRedirects = (published: Iterable<string>, current: Map<string, string>): { from: string; to: string }[] => {
  const out: { from: string; to: string }[] = [];
  for (const from of Array.from(new Set(published)).sort()) {
    const to = current.get(slugShortId(from));
    if (to && to !== from) out.push({ from, to });
  }
  return out;
};
