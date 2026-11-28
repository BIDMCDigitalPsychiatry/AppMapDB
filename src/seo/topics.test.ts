import { appsForTopic, buildTopics, currentApprovedApps, MIN_TOPIC_APPS, parseTopicPath, topicPath, topicsForApp, topicStats } from './topics';

const app = (id: string, name: string, extra: any = {}) => ({ _id: `${id}-v1`, groupId: id, name, approved: true, updated: 1, ...extra });

describe('currentApprovedApps', () => {
  it('keeps only the latest approved rating of each app', () => {
    const rows = [
      app('aaaaaaaa', 'Old name', { _id: 'a1', updated: 1 }),
      app('aaaaaaaa', 'New name', { _id: 'a2', updated: 5 }),
      app('bbbbbbbb', 'Draft', { draft: true }),
      app('cccccccc', 'Deleted', { delete: true }),
      app('dddddddd', 'Pending', { approved: false })
    ];
    expect(currentApprovedApps(rows).map(a => a.name)).toEqual(['New name']);
  });
});

describe('topics', () => {
  const ocd = Array.from({ length: MIN_TOPIC_APPS }, (_, i) =>
    app(`0000000${i}`, `App ${String.fromCharCode(69 - i)}`, {
      conditions: ['OCD', 'Non-Specific'],
      treatmentApproaches: ['CBT', 'MIND-PATH Study'],
      costs: i === 0 ? ['Totally Free'] : ['Subscription'],
      privacies: ['Has Privacy Policy'],
      platforms: ['iOS']
    })
  );
  const few = [app('99999999', 'Lonely', { conditions: ['PTSD'] })];
  const apps = [...ocd, ...few];

  it('builds a page only for topics with enough apps, never Non-Specific or staff-only tags', () => {
    const topics = buildTopics(apps);
    expect(topics.map(t => `${t.kind}/${t.slug}`)).toEqual(['conditions/ocd', 'approaches/cbt']);
  });

  it('lists apps alphabetically, not ranked', () => {
    expect(appsForTopic(apps, { kind: 'conditions', value: 'OCD' }).map(a => a.name)).toEqual(['App A', 'App B', 'App C', 'App D', 'App E']);
  });

  it('counts what raters recorded', () => {
    expect(topicStats(ocd)).toEqual({ total: 5, totallyFree: 1, privacyPolicy: 5, supportingStudies: 0, ios: 5, android: 0 });
  });

  it('finds an app’s topics', () => {
    expect(topicsForApp(ocd[0], buildTopics(apps)).map(t => t.slug)).toEqual(['ocd', 'cbt']);
    expect(topicsForApp(few[0], buildTopics(apps))).toEqual([]);
  });

  it('builds and parses addresses', () => {
    expect(topicPath({ kind: 'conditions', slug: 'stress-and-anxiety' }, 'de')).toBe('/de/conditions/stress-and-anxiety');
    expect(parseTopicPath('/fr/approaches/cbt')).toEqual({ lang: 'fr', kind: 'approaches', slug: 'cbt' });
    expect(parseTopicPath('/conditions/ocd')).toEqual({ lang: 'en', kind: 'conditions', slug: 'ocd' });
    expect(parseTopicPath('/apps/ocd')).toBeNull();
  });
});
