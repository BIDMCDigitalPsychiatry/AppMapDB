import * as React from 'react';
import { appGroupId } from '../appUrl';

/*
 * Saved apps in the store app: kept on the phone (localStorage), never sent anywhere. Each entry holds a
 * copy of the app's record, so the Saved tab and the app's page still open without an internet connection.
 * Keyed by groupId, which every rating/version of an app shares, so saving survives new ratings.
 */

export const SAVED_KEY = 'mindapps-saved-apps';

export type SavedApp = { id: string; savedAt: number; app: any };

// Card props that are not part of the app's record (see ApplicationsGridItem).
const NOT_APP_DATA = ['index', 'isPwa', 'children', 'filterMatches'];

export const toRecord = (app: any) => {
  const record: any = {};
  Object.keys(app ?? {}).forEach(key => {
    const value = app[key];
    if (!NOT_APP_DATA.includes(key) && typeof value !== 'function') record[key] = value;
  });
  return record;
};

function read(): SavedApp[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter(s => s && typeof s.id === 'string' && s.app) : [];
  } catch {
    return [];
  }
}

let cache: SavedApp[] | null = null;
const listeners = new Set<() => void>();

const getSaved = (): SavedApp[] => (cache ??= read());

function write(list: SavedApp[]) {
  cache = list;
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  } catch {
    // Storage full or unavailable: the list still works until the app closes.
  }
  listeners.forEach(l => l());
}

export const isSaved = (app: any) => {
  const id = appGroupId(app);
  return !!id && getSaved().some(s => s.id === id);
};

// Newest first.
export function saveApp(app: any) {
  const id = appGroupId(app);
  if (!id || isSaved(app)) return;
  write([{ id, savedAt: Date.now(), app: toRecord(app) }, ...getSaved()]);
}

export function unsaveApp(app: any) {
  const id = appGroupId(app);
  write(getSaved().filter(s => s.id !== id));
}

// Keeps a saved app's copy current when its latest record is seen (e.g. its page opened online).
export function refreshSavedApp(app: any) {
  const id = appGroupId(app);
  const list = getSaved();
  const index = list.findIndex(s => s.id === id);
  if (index < 0) return;
  const record = toRecord(app);
  if (JSON.stringify(record) === JSON.stringify(list[index].app)) return;
  write(list.map((s, i) => (i === index ? { ...s, app: record } : s)));
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useSavedApps = (): SavedApp[] => React.useSyncExternalStore(subscribe, getSaved, getSaved);

export const useIsSaved = (app: any): boolean => {
  const id = appGroupId(app);
  const list = useSavedApps();
  return !!id && list.some(s => s.id === id);
};

// Tests only.
export const resetSavedCache = () => {
  cache = null;
};
