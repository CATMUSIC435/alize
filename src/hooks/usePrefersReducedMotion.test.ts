import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { getPrefersReducedMotion, usePrefersReducedMotion } from './usePrefersReducedMotion';

const createMatchMediaMock = (matches: boolean) =>
  vi.fn<(query: string) => MediaQueryList>().mockImplementation((query) => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn<() => void>(),
    removeListener: vi.fn<() => void>(),
    addEventListener: vi.fn<() => void>(),
    removeEventListener: vi.fn<() => void>(),
    dispatchEvent: vi.fn<() => boolean>(),
  }));

describe(usePrefersReducedMotion, () => {
  it('exports hook function', () => {
    expectTypeOf(usePrefersReducedMotion).toBeFunction();
  });

  describe(getPrefersReducedMotion, () => {
    it('returns false when media query does not match', () => {
      vi.stubGlobal('matchMedia', createMatchMediaMock(false));

      expect(getPrefersReducedMotion()).toBeFalsy();

      vi.unstubAllGlobals();
    });

    it('returns true when reduced motion is preferred', () => {
      vi.stubGlobal('matchMedia', createMatchMediaMock(true));

      expect(getPrefersReducedMotion()).toBeTruthy();

      vi.unstubAllGlobals();
    });
  });
});
