/*
 * Search-result title and description for each app page, and the "similar apps" links, for
 * scripts/seo/generate.ts.
 *
 * Titles and descriptions only restate what MIND's raters entered in the evaluation (cost, platforms,
 * conditions, privacy policy, supporting studies) and the review date, using the same labels the page
 * shows. The surrounding words are fixed template text from pageText.ts. Nothing is summarized or
 * inferred: a field the rater left empty is simply left out, and the rater's free-text review is not
 * used.
 *
 * Kept free of Node/browser APIs so it can be unit-tested.
 */
import { appDisplayName, appGroupId } from '../appUrl';
import { withReplacement } from '../database/models/Application';
import { text } from './pageText';

type Translate = (key: string, vars?: Record<string, any>) => string;

const MAX_TITLE = 70; // past this, search engines cut the title off
const MAX_DESCRIPTION = 240; // results show ~155–160 characters (more on mobile); the most useful facts go first

const values = (app: any, field: string): string[] => (Array.isArray(app?.[field]) ? app[field].filter(v => typeof v === 'string' && v.trim()) : []);

// The two flags worth a place in the snippet. Each is shown only if the rater selected it.
const HIGHLIGHTS: { field: string; heading: string; value: string }[] = [
  { field: 'privacies', heading: text.privacyHeading, value: 'Has Privacy Policy' },
  { field: 'clinicalFoundations', heading: text.clinicalFoundationHeading, value: 'Supporting Studies' }
];

const list = (t: Translate, items: string[]) => items.map(v => t(withReplacement(v))).join(', ');

export const appTitle = (app: any, t: Translate): string => {
  const name = appDisplayName(app);
  const costs = list(t, values(app, 'costs'));
  const platforms = list(t, values(app, 'platforms'));
  const candidates = [[costs, platforms], [costs], []].map(parts => parts.filter(Boolean).join(' · '));
  for (const facts of candidates) {
    const title = facts ? t(text.appTitleWithFacts, { name, facts }) : t(text.appTitle, { name });
    if (title.length <= MAX_TITLE || !facts) return title;
  }
  return t(text.appTitle, { name });
};

export const appDescription = (app: any, t: Translate, reviewedDate: string): string => {
  const name = appDisplayName(app);
  const parts = [reviewedDate ? t(text.appDescriptionReviewed, { name, date: reviewedDate }) : t(text.appDescriptionIntro, { name })];

  const costs = values(app, 'costs');
  const conditions = values(app, 'conditions').filter(c => c !== 'Non-Specific');
  const platforms = values(app, 'platforms');
  const optional = [
    costs.length && t(text.costLine, { list: list(t, costs) }),
    conditions.length && t(text.conditionsLine, { list: list(t, conditions.slice(0, 4)) }),
    ...HIGHLIGHTS.map(h => values(app, h.field).includes(h.value) && t(text.fieldLine, { heading: t(h.heading), value: t(h.value) })),
    platforms.length && t(text.platformsLine, { list: list(t, platforms) }) // already in the title
  ].filter(Boolean) as string[];

  for (const part of optional) {
    if ([...parts, part].join(' ').length > MAX_DESCRIPTION) continue; // skip a long part, a shorter later one may still fit
    parts.push(part);
  }
  // No evaluation details at all: fall back to the general description.
  return parts.length > 1 ? parts.join(' ') : t(text.appDescription, { name });
};

/*
 * Up to `count` other apps that share the most conditions (and then treatment approaches) with `app`.
 * Ties are broken by a hash of the two ids rather than by name, so links spread across the whole
 * library instead of piling onto apps early in the alphabet — the point is that every page gets linked
 * from somewhere, which helps search engines find and index it.
 */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

export const similarApps = (app: any, apps: any[], count = 6): any[] => {
  const id = appGroupId(app);
  const conditions = new Set(values(app, 'conditions'));
  const approaches = new Set(values(app, 'treatmentApproaches'));
  const weight = (c: string) => (c === 'Non-Specific' ? 0.5 : 2);

  return apps
    .filter(other => appGroupId(other) !== id)
    .map(other => {
      const score =
        values(other, 'conditions').reduce((s, c) => s + (conditions.has(c) ? weight(c) : 0), 0) +
        values(other, 'treatmentApproaches').reduce((s, a) => s + (approaches.has(a) ? 1 : 0), 0);
      return { other, score, tie: hash(`${id}:${appGroupId(other)}`) };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.tie - b.tie)
    .slice(0, count)
    .map(x => x.other);
};
