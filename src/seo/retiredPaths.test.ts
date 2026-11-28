import { isAppSlug, parsePathHistory, parseSitemapSlugs, retiredRedirects, serializePathHistory, slugShortId } from './retiredPaths';

describe('retiredPaths', () => {
  it('recognises app slugs and their id', () => {
    expect(isAppSlug('adhd-test-for-adults-721f6cba')).toBe(true);
    expect(slugShortId('adhd-test-for-adults-721f6cba')).toBe('721f6cba');
    expect(isAppSlug('../../etc/passwd-721f6cba')).toBe(false);
    expect(isAppSlug('no-id-here')).toBe(false);
  });

  it('reads slugs from the history file and ignores junk', () => {
    expect(parsePathHistory(JSON.stringify({ slugs: ['a-721f6cba', '../x-721f6cba', 5] }))).toEqual(['a-721f6cba']);
    expect(parsePathHistory('not json')).toEqual([]);
    expect(parsePathHistory(null)).toEqual([]);
  });

  it('reads app slugs from a sitemap, including language alternates', () => {
    const xml = `<url><loc>https://mindapps.org/apps/old-name-721f6cba</loc>
      <xhtml:link rel="alternate" hreflang="de" href="https://mindapps.org/de/apps/old-name-721f6cba"/></url>
      <url><loc>https://mindapps.org/Apps</loc></url>`;
    expect(parseSitemapSlugs(xml)).toEqual(['old-name-721f6cba']);
  });

  it('redirects only old slugs of apps that still exist under a different slug', () => {
    const current = new Map([
      ['721f6cba', 'adhd-test-for-adults-721f6cba'],
      ['e11dc489', 'recoverysky-aa-na-cma-meetings-e11dc489']
    ]);
    const published = [
      'adhd-test-science-based-and-fun-721f6cba', // renamed → redirect
      'adhd-test-for-adults-721f6cba', // current → no redirect
      'removed-app-0000beef', // no longer listed → skipped
      'recoverysky-aa-meetings-e11dc489',
      'recoverysky-aa-meetings-e11dc489' // duplicates collapse
    ];
    expect(retiredRedirects(published, current)).toEqual([
      { from: 'adhd-test-science-based-and-fun-721f6cba', to: 'adhd-test-for-adults-721f6cba' },
      { from: 'recoverysky-aa-meetings-e11dc489', to: 'recoverysky-aa-na-cma-meetings-e11dc489' }
    ]);
  });

  it('serializes a sorted, de-duplicated history', () => {
    const json = serializePathHistory(['b-0000beef', 'a-721f6cba', 'b-0000beef', 'bad'], new Date('2026-11-28T00:00:00Z'));
    expect(JSON.parse(json)).toEqual({ updated: '2026-11-28T00:00:00.000Z', slugs: ['a-721f6cba', 'b-0000beef'] });
  });
});
