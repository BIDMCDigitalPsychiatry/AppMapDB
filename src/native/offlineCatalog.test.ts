import { beforeEach, describe, expect, it } from 'vitest';
import { pruneOfflineRows, restoreOfflineCatalog, saveOfflineCatalog, setOfflineStoreForTests } from './offlineCatalog';

const memoryStore = () => {
  const m = new Map<string, any>();
  return {
    getItem: async (k: string) => (m.has(k) ? structuredClone(m.get(k)) : null),
    setItem: async (k: string, v: any) => {
      m.set(k, structuredClone(v));
      return v;
    }
  } as any;
};

// The redux table setter: takes a value or an updater, like setDatabaseTable.
const appList = (initial = {}) => {
  let state: any = initial;
  const setApps = (payload: any) => {
    state = typeof payload === 'function' ? payload(state) : payload;
  };
  return { setApps, get: () => state };
};

describe('offline catalog', () => {
  beforeEach(() => setOfflineStoreForTests(memoryStore()));

  it('restores nothing before a catalog was saved', async () => {
    const list = appList();
    expect((await restoreOfflineCatalog(list.setApps)).size).toBe(0);
    expect(list.get()).toEqual({});
  });

  it('restores the saved catalog into an empty list', async () => {
    await saveOfflineCatalog([{ _id: 'a', name: 'A' }, { _id: 'b', name: 'B' }]);
    const list = appList();
    const restored = await restoreOfflineCatalog(list.setApps);
    expect(Array.from(restored)).toEqual(['a', 'b']);
    expect(Object.keys(list.get())).toEqual(['a', 'b']);
  });

  it('leaves a list that already loaded alone', async () => {
    await saveOfflineCatalog([{ _id: 'a' }]);
    const list = appList({ live: { _id: 'live' } });
    expect((await restoreOfflineCatalog(list.setApps)).size).toBe(0);
    expect(Object.keys(list.get())).toEqual(['live']);
  });

  it('drops restored rows the fresh load no longer has', async () => {
    const list = appList({ a: { _id: 'a' }, b: { _id: 'b' }, c: { _id: 'c' } });
    pruneOfflineRows(list.setApps, new Set(['a', 'b']), new Set(['a', 'c']));
    expect(Object.keys(list.get())).toEqual(['a', 'c']);
  });

  it('does not save an empty load', async () => {
    await saveOfflineCatalog([{ _id: 'a' }]);
    await saveOfflineCatalog([]);
    const list = appList();
    expect((await restoreOfflineCatalog(list.setApps)).size).toBe(1);
  });
});
