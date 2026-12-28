'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/store/useUIStore';

function resolveThemeFromSections(probeY: number): 'light' | 'dark' | null {
  const themedNodes = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
  let matchedTheme: 'light' | 'dark' | null = null;

  for (const node of themedNodes) {
    const rect = node.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom > probeY) {
      const attr = node.dataset.navTheme;
      if (attr === 'light' || attr === 'dark') {
        matchedTheme = attr;
      }
    }
  }

  return matchedTheme;
}

function applyViewportThemes() {
  const headerProbeY = Math.round(Math.min(72, window.innerHeight * 0.12));
  const indicatorProbeY = Math.round(window.innerHeight * 0.72);
  const nextHeaderTheme = resolveThemeFromSections(headerProbeY);
  const nextIndicatorTheme = resolveThemeFromSections(indicatorProbeY);

  const store = useUIStore.getState();
  if (nextHeaderTheme && nextHeaderTheme !== store.headerTheme) {
    store.setHeaderTheme(nextHeaderTheme);
  }
  if (nextIndicatorTheme && nextIndicatorTheme !== store.scrollIndicatorTheme) {
    store.setScrollIndicatorTheme(nextIndicatorTheme);
  }
}

export function ScrollManager() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;

    if (typeof window !== 'undefined') {
      let rafId: number | null = null;

      const scheduleThemeSync = () => {
        if (rafId !== null) {
          return;
        }
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          applyViewportThemes();
        });
      };

      applyViewportThemes();

      const mutationObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.addedNodes.length > 0) {
            scheduleThemeSync();
            break;
          }
        }
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });

      window.addEventListener('scroll', scheduleThemeSync, { passive: true });
      window.addEventListener('resize', scheduleThemeSync, { passive: true });
      cleanup = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
        }
        window.removeEventListener('scroll', scheduleThemeSync);
        window.removeEventListener('resize', scheduleThemeSync);
        mutationObserver.disconnect();
      };
    }

    return cleanup;
  }, []);

  return null;
}
