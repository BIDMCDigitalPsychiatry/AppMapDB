import { describe, expect, it, vi } from 'vitest';

vi.mock('@capgo/capacitor-updater', () => ({ CapacitorUpdater: {} }));
vi.mock('@capacitor/app', () => ({ App: {} }));

import { nativeBuildNumber, shouldUpdate } from './liveUpdate';

describe('nativeBuildNumber', () => {
  it('reads the native-version.json build from what iOS and Android report', () => {
    expect(nativeBuildNumber('3.57')).toBe(3); // iOS store build
    expect(nativeBuildNumber('3057')).toBe(3); // Android store build
    expect(nativeBuildNumber('1')).toBe(1); // local build
    expect(nativeBuildNumber('')).toBeNaN();
  });
});

const latest = { version: 'abc123', url: 'https://mindapps.org/native-updates/abc123.zip', checksum: 'f00d', minNativeBuild: 2 };

describe('shouldUpdate', () => {
  it('updates a published bundle to a newer one the phone can run', () => {
    expect(shouldUpdate(latest, 'old999', 2)).toBe(true);
    expect(shouldUpdate(latest, 'old999', 5)).toBe(true);
  });

  it('skips a bundle that needs a newer store build', () => {
    expect(shouldUpdate(latest, 'old999', 1)).toBe(false);
  });

  it('skips the version already running', () => {
    expect(shouldUpdate(latest, 'abc123', 2)).toBe(false);
  });

  it('never replaces a local build', () => {
    expect(shouldUpdate(latest, '', 2)).toBe(false);
  });

  it('ignores incomplete or non-https entries', () => {
    expect(shouldUpdate(null, 'old', 2)).toBe(false);
    expect(shouldUpdate({ ...latest, checksum: '' }, 'old', 2)).toBe(false);
    expect(shouldUpdate({ ...latest, url: 'http://mindapps.org/x.zip' }, 'old', 2)).toBe(false);
    expect(shouldUpdate(latest, 'old', NaN)).toBe(false);
  });
});
