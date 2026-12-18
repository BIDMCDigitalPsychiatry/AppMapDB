import { afterEach, describe, expect, it, vi } from 'vitest';

const platform = { name: 'web' };
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => platform.name, isNativePlatform: () => platform.name !== 'web' }
}));

import { isIosApp, visiblePlatforms } from './platform';

describe('visiblePlatforms', () => {
  afterEach(() => {
    platform.name = 'web';
  });

  it('keeps every platform on the website and in the Android app', () => {
    expect(visiblePlatforms(['Android', 'iOS', 'Web'])).toEqual(['Android', 'iOS', 'Web']);
    platform.name = 'android';
    expect(isIosApp()).toBe(false);
    expect(visiblePlatforms(['Android', 'iOS', 'Web'])).toEqual(['Android', 'iOS', 'Web']);
  });

  it('leaves out Android in the iOS app', () => {
    platform.name = 'ios';
    expect(isIosApp()).toBe(true);
    expect(visiblePlatforms(['Android', 'iOS', 'Web'])).toEqual(['iOS', 'Web']);
  });
});
