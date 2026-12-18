import { beforeEach, describe, expect, it } from 'vitest';
import { SAVED_KEY, isSaved, refreshSavedApp, resetSavedCache, saveApp, toRecord, unsaveApp } from './saved';

const stored = () => JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? '[]');

describe('saved apps', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetSavedCache();
  });

  it('saves by groupId, newest first, without duplicates', () => {
    saveApp({ _id: 'r1', groupId: 'g1', name: 'One' });
    saveApp({ _id: 'r2', groupId: 'g2', name: 'Two' });
    saveApp({ _id: 'r3', groupId: 'g1', name: 'One, newer rating' });
    expect(stored().map(s => s.id)).toEqual(['g2', 'g1']);
    expect(isSaved({ _id: 'other', groupId: 'g1' })).toBe(true);
  });

  it('removes an app', () => {
    saveApp({ _id: 'r1', groupId: 'g1' });
    unsaveApp({ _id: 'r9', groupId: 'g1' });
    expect(stored()).toEqual([]);
    expect(isSaved({ groupId: 'g1' })).toBe(false);
  });

  it('keeps only the app record, not card props', () => {
    expect(toRecord({ _id: 'r1', name: 'One', isPwa: true, filterMatches: [], onClick: () => 1 })).toEqual({ _id: 'r1', name: 'One' });
  });

  it('refreshes the stored copy of a saved app only', () => {
    saveApp({ _id: 'r1', groupId: 'g1', name: 'Old' });
    refreshSavedApp({ _id: 'r2', groupId: 'g1', name: 'New' });
    refreshSavedApp({ _id: 'r5', groupId: 'g5', name: 'Not saved' });
    expect(stored()).toHaveLength(1);
    expect(stored()[0].app.name).toBe('New');
  });

  it('survives a reload and ignores corrupt storage', () => {
    saveApp({ groupId: 'g1' });
    resetSavedCache();
    expect(isSaved({ groupId: 'g1' })).toBe(true);
    window.localStorage.setItem(SAVED_KEY, '{not json');
    resetSavedCache();
    expect(isSaved({ groupId: 'g1' })).toBe(false);
  });
});
