/*
 * Condition and treatment-approach pages ("topic" pages): /conditions/<slug> and /approaches/<slug>,
 * plus /fr/… and /de/…, e.g. /conditions/ocd, /approaches/cbt.
 *
 * Strictly factual: a page lists the apps whose rater tagged that condition or approach, and counts of
 * what those raters recorded. Nothing is ranked (apps are listed by name), summarized or interpreted.
 *
 * Data: only each app's latest approved rating (currentApprovedApps below), the same rule the app pages,
 * the library and the generator use. Shared by scripts/seo/generate.ts (static pages) and the site
 * (TopicPage, and the links on app pages), so the two always agree on which pages exist.
 *
 * Kept free of React/browser imports so the build script can load it.
 */
import { appDisplayName, appGroupId, appPath, slugify, type Language } from '../appUrl';
import { StaffOnlyTreatmentApproaches } from '../database/models/Application';

export type TopicKind = 'conditions' | 'approaches';

export interface Topic {
  kind: TopicKind;
  value: string; // the stored tag value, e.g. 'Stress & Anxiety'
  slug: string; // e.g. 'stress-and-anxiety'
}

// Below this many apps a page would be thin; search engines treat many thin near-duplicates as spam.
export const MIN_TOPIC_APPS = 5;

const FIELD: Record<TopicKind, string> = { conditions: 'conditions', approaches: 'treatmentApproaches' };
// The library filter each kind maps to (src/components/pages/useAppTableData.tsx).
export const TOPIC_FILTER: Record<TopicKind, string> = { conditions: 'Conditions', approaches: 'TreatmentApproaches' };

// Not topics: "Non-Specific" isn't a condition people look for, and study tags aren't treatment approaches.
const EXCLUDED: Record<TopicKind, string[]> = { conditions: ['Non-Specific'], approaches: StaffOnlyTreatmentApproaches };

const tagValues = (app: any, field: string): string[] => (Array.isArray(app?.[field]) ? app[field].filter(v => typeof v === 'string' && v.trim()) : []);

/*
 * One record per app: its latest approved rating. The current-index query already returns only rows
 * flagged as current+approved; if those flags ever drift (two approved rows in one app's group), the
 * most recently updated one wins, as in the library.
 */
export const currentApprovedApps = (rows: any[]): any[] => {
  const byGroup = new Map<string, any>();
  for (const r of rows) {
    if (!r || r.draft === true || r.delete === true || r.approved !== true) continue;
    const g = appGroupId(r);
    const prev = byGroup.get(g);
    if (!prev || (r.updated ?? 0) > (prev.updated ?? 0)) byGroup.set(g, r);
  }
  return Array.from(byGroup.values());
};

export const topicPath = (topic: { kind: TopicKind; slug: string }, lang: Language = 'en') =>
  `${lang === 'en' ? '' : `/${lang}`}/${topic.kind}/${topic.slug}`;

const TOPIC_PATH = /^\/(?:(fr|de)\/)?(conditions|approaches)\/([a-z0-9-]+)\/?$/;
export const parseTopicPath = (pathname: string): { lang: Language; kind: TopicKind; slug: string } | null => {
  const m = TOPIC_PATH.exec(String(pathname ?? '').toLowerCase());
  return m ? { lang: ((m[1] as Language) || 'en'), kind: m[2] as TopicKind, slug: m[3] } : null;
};

const byName = (a: any, b: any) => appDisplayName(a).localeCompare(appDisplayName(b), 'en', { sensitivity: 'base' }) || appPath(a).localeCompare(appPath(b));

export const appsForTopic = (apps: any[], topic: Pick<Topic, 'kind' | 'value'>): any[] =>
  apps.filter(a => tagValues(a, FIELD[topic.kind]).includes(topic.value)).sort(byName);

// Every topic with at least MIN_TOPIC_APPS apps, in a stable order (kind, then tag value).
export const buildTopics = (apps: any[]): (Topic & { apps: any[] })[] => {
  const out: (Topic & { apps: any[] })[] = [];
  for (const kind of ['conditions', 'approaches'] as TopicKind[]) {
    const values = new Set<string>();
    for (const a of apps) for (const v of tagValues(a, FIELD[kind])) if (!EXCLUDED[kind].includes(v)) values.add(v);
    for (const value of Array.from(values).sort((x, y) => x.localeCompare(y))) {
      const slug = slugify(value);
      if (!slug) continue;
      const list = appsForTopic(apps, { kind, value });
      if (list.length >= MIN_TOPIC_APPS) out.push({ kind, value, slug, apps: list });
    }
  }
  return out;
};

// The topics an app belongs to (for "See all … apps" links on its page).
export const topicsForApp = (app: any, topics: Topic[]): Topic[] =>
  topics.filter(t => tagValues(app, FIELD[t.kind]).includes(t.value));

// Counts of what raters recorded, for the page's summary line.
export const topicStats = (apps: any[]) => {
  const count = (field: string, value: string) => apps.filter(a => tagValues(a, field).includes(value)).length;
  return {
    total: apps.length,
    totallyFree: count('costs', 'Totally Free'),
    privacyPolicy: count('privacies', 'Has Privacy Policy'),
    supportingStudies: count('clinicalFoundations', 'Supporting Studies'),
    ios: count('platforms', 'iOS'),
    android: count('platforms', 'Android')
  };
};

// The per-app fields a topic page shows (also embedded in the page for the site to render).
export const topicListEntry = (app: any) => ({
  name: appDisplayName(app),
  path: appPath(app),
  shortPath: appPath(app).replace(/^\/apps\//, ''), // slug, combined with the page's language prefix
  costs: tagValues(app, 'costs'),
  platforms: tagValues(app, 'platforms'),
  privacyPolicy: tagValues(app, 'privacies').includes('Has Privacy Policy'),
  supportingStudies: tagValues(app, 'clinicalFoundations').includes('Supporting Studies'),
  updated: app.updated ?? 0
});
export type TopicListEntry = ReturnType<typeof topicListEntry>;
