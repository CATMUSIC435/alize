import { describe, expectTypeOf, it } from 'vitest';
import { useInViewport } from './useInViewport';

describe(useInViewport, () => {
  it('exports hook function', () => {
    expectTypeOf(useInViewport).toBeFunction();
  });
});
