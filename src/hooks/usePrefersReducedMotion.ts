'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Returns whether the environment indicates reduced motion preference.
 * @param query Media query string (defaults to prefers-reduced-motion).
 * @returns Boolean flag.
 */
export function getPrefersReducedMotion(query: string = QUERY): boolean {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia(query).matches;
  }

  if (typeof matchMedia === 'function') {
    return matchMedia(query).matches;
  }

  return false;
}

function subscribe(onStoreChange: () => void) {
  const mediaQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(QUERY)
      : null;

  mediaQuery?.addEventListener('change', onStoreChange);
  return () => {
    mediaQuery?.removeEventListener('change', onStoreChange);
  };
}

function getSnapshot() {
  return getPrefersReducedMotion();
}

function getServerSnapshot() {
  return false;
}

/**
 * Detects whether the user prefers reduced motion for accessibility and low-power performance.
 * Uses useSyncExternalStore for tear-free, SSR-safe subscription.
 * @returns Boolean indicating if reduced motion is requested.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
