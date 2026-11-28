import { appDescription, appTitle, similarApps } from './appMeta';

// English: the key is the text.
const t = (key: string, vars: Record<string, any> = {}) => key.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

const nocd = {
  _id: 'aaaaaaaa-1',
  name: 'NOCD',
  costs: ['Free to Download', 'Subscription'],
  platforms: ['iOS', 'Android'],
  conditions: ['OCD', 'Stress & Anxiety'],
  privacies: ['Has Privacy Policy', 'Data Stored on Server'],
  clinicalFoundations: ['Supporting Studies']
};

describe('appTitle', () => {
  it('lists the rater-entered cost and platforms', () => {
    expect(appTitle(nocd, t)).toBe('NOCD: Free to Download, Subscription · iOS, Android – MIND evaluation');
  });

  it('drops facts that would make the title too long', () => {
    const long = { ...nocd, name: 'A Very Long App Name For Testing Purposes' };
    expect(appTitle(long, t)).toBe('A Very Long App Name For Testing Purposes – MIND app evaluation');
    const medium = { ...nocd, name: 'Medium Length Name' }; // cost fits, cost + platforms doesn't
    expect(appTitle(medium, t)).toBe('Medium Length Name: Free to Download, Subscription – MIND evaluation');
  });

  it('falls back to the plain title when nothing was entered', () => {
    expect(appTitle({ name: 'Empty' }, t)).toBe('Empty – MIND app evaluation');
  });
});

describe('appDescription', () => {
  it('restates only what the rater entered', () => {
    expect(appDescription(nocd, t, 'Oct 2026')).toBe(
      'MIND evaluation of NOCD, last reviewed Oct 2026. Cost: Free to Download, Subscription. Supported conditions: OCD, Stress & Anxiety. Privacy: Has Privacy Policy. Clinical Foundation: Supporting Studies. Platforms: iOS, Android.'
    );
  });

  it('leaves out flags the rater did not select', () => {
    const d = appDescription({ ...nocd, privacies: [], clinicalFoundations: [] }, t, '');
    expect(d).not.toMatch(/Privacy|Supporting Studies/);
    expect(d.startsWith('MIND evaluation of NOCD. ')).toBe(true);
  });

  it('falls back to the general description with no evaluation details', () => {
    expect(appDescription({ name: 'Empty' }, t, 'Oct 2026')).toBe('Independent MIND evaluation of Empty: cost, privacy, supporting evidence and features.');
  });

  it('stays within the length limit', () => {
    const many = { ...nocd, conditions: ['ADD/ADHD', 'Mood Disorders', 'Bipolar Disorder', 'Personality Disorders', 'Eating Disorders'] };
    expect(appDescription(many, t, 'September 2026').length).toBeLessThanOrEqual(240);
  });
});

describe('similarApps', () => {
  const apps = [
    nocd,
    { _id: 'bbbbbbbb-1', name: 'OCD Other', conditions: ['OCD'] },
    { _id: 'cccccccc-1', name: 'Anxiety', conditions: ['Stress & Anxiety'] },
    { _id: 'dddddddd-1', name: 'Sleep', conditions: ['Sleep'] }
  ];

  it('returns apps sharing conditions, never the app itself or unrelated apps', () => {
    const names = similarApps(nocd, apps).map(a => a.name);
    expect(names).toHaveLength(2);
    expect(names).toEqual(expect.arrayContaining(['OCD Other', 'Anxiety']));
  });

  it('respects the count', () => {
    expect(similarApps(nocd, apps, 1)).toHaveLength(1);
  });
});
