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

function applyHeaderTheme(theme: 'light' | 'dark' | null) {
  if (!theme) {
    return;
  }
  const store = useUIStore.getState();
  if (theme !== store.headerTheme) {
    store.setHeaderTheme(theme);
  }
}

export function ScrollManager() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;

    if (typeof window !== 'undefined') {
      const observed = new WeakSet<HTMLElement>();
      let observer: IntersectionObserver | null = null;

      const observeAllSections = () => {
        if (!observer) {
          return;
        }
        const nodes = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
        for (const node of nodes) {
          if (!observed.has(node)) {
            observed.add(node);
            observer.observe(node);
          }
        }
      };

      const setupObserver = () => {
        observer?.disconnect();
        const probeY = Math.round(Math.min(72, window.innerHeight * 0.12));
        const bottomMargin = Math.max(0, window.innerHeight - probeY - 1);

        applyHeaderTheme(resolveThemeFromSections(probeY));

        observer = new IntersectionObserver(
          (entries) => {
            let nextTheme: 'light' | 'dark' | null = null;
            for (const entry of entries) {
              if (entry.isIntersecting && entry.target instanceof HTMLElement) {
                const attr = entry.target.dataset.navTheme;
                if (attr === 'light' || attr === 'dark') {
                  nextTheme = attr;
                }
              }
            }
            applyHeaderTheme(nextTheme);
          },
          {
            rootMargin: `-${probeY}px 0px -${bottomMargin}px 0px`,
            threshold: 0,
          },
        );

        // Re-observe all themed sections after observer rebuild
        const nodes = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
        for (const node of nodes) {
          observed.add(node);
          observer.observe(node);
        }
      };

      setupObserver();

      // Pick up dynamic() below-the-fold sections as they hydrate, coalesced per animation frame
      let rafId: number | null = null;
      const scheduleObserveSections = () => {
        if (rafId !== null) {
          return;
        }
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          observeAllSections();
        });
      };

      const mutationObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.addedNodes.length > 0) {
            scheduleObserveSections();
            break;
          }
        }
      });
      const observeTarget = document.querySelector('#alize-scroll-root') ?? document.body;
      mutationObserver.observe(observeTarget, { childList: true, subtree: true });

      window.addEventListener('resize', setupObserver, { passive: true });
      cleanup = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
        }
        window.removeEventListener('resize', setupObserver);
        mutationObserver.disconnect();
        observer?.disconnect();
      };
    }

    return cleanup;
  }, []);

  return null;
}
