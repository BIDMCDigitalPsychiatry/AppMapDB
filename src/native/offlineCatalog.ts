import * as React from 'react';
import * as localforage from 'localforage';

/*
 * The store app's offline catalog: the approved apps from the last successful load, kept on the phone
 * (IndexedDB). On launch the app shows them at once, online or not, then replaces them with the fresh
 * list; with no connection, Browse, Find and every app page keep working from this copy.
 *
 * The website doesn't do this (it reloads the catalog on every visit and keeps nothing): only the native
 * build calls these functions (see useAppTableData).
 */

type Store = Pick<LocalForage, 'getItem' | 'setItem'>;
type Catalog = { savedAt: number; rows: any[] };

const KEY = 'catalog-v1';
let store: Store | null = null;
const getStore = (): Store => (store ??= localforage.createInstance({ name: 'mindapps-offline', storeName: 'catalog' }));

// What the top bar shows: when the phone's copy was saved, and whether the last live load failed
// (the WebView's navigator.onLine can't be trusted to notice a lost connection on Android).
type Status = { savedAt: number | null; loadFailed: boolean };
let status: Status = { savedAt: null, loadFailed: false };
const listeners = new Set<() => void>();
const setStatus = (change: Partial<Status>) => {
  status = { ...status, ...change };
  listeners.forEach(l => l());
};
const setSavedAt = (savedAt: number | null) => setStatus({ savedAt });

// Called after each live load of the catalog (store app only).
export const setCatalogLoadFailed = (loadFailed: boolean) => loadFailed !== status.loadFailed && setStatus({ loadFailed });

/*
 * Puts the cached catalog into the (still empty) app list. Returns the ids it added, so they can be dropped
 * once the fresh load shows an app is gone. Never throws: a missing or unreadable cache just means none.
 */
export async function restoreOfflineCatalog(setApps): Promise<Set<string>> {
  try {
    const cached = await getStore().getItem<Catalog>(KEY);
    if (!cached?.rows?.length) return new Set();
    const added = new Set<string>();
    setApps(prev => {
      if (Object.keys(prev ?? {}).length) return prev; // a live load got there first
      const next = {};
      cached.rows.forEach(row => {
        if (row?._id) {
          next[row._id] = row;
          added.add(row._id);
        }
      });
      return next;
    });
    setSavedAt(cached.savedAt);
    return added;
  } catch {
    return new Set();
  }
}

// Keeps the approved apps of a complete, successful load for next time.
export async function saveOfflineCatalog(approvedRows: any[]) {
  if (!approvedRows?.length) return;
  const catalog: Catalog = { savedAt: Date.now(), rows: approvedRows };
  try {
    await getStore().setItem(KEY, catalog);
    setSavedAt(catalog.savedAt);
  } catch {
    // Storage full or unavailable: the app still works online.
  }
}

// After a fresh load: drop cached rows the database no longer lists (an app removed or re-rated since).
export function pruneOfflineRows(setApps, restored: Set<string>, freshIds: Set<string>) {
  const gone = Array.from(restored).filter(id => !freshIds.has(id));
  if (!gone.length) return;
  setApps(prev => {
    const next = { ...prev };
    gone.forEach(id => delete next[id]);
    return next;
  });
}

// When the catalog on the phone was saved (null until one is restored or saved this session), and whether
// the last live load failed.
export const useOfflineCatalogStatus = (): Status =>
  React.useSyncExternalStore(
    l => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => status,
    () => status
  );

// Tests only.
export const setOfflineStoreForTests = (s: Store | null) => {
  store = s;
  status = { savedAt: null, loadFailed: false };
};
