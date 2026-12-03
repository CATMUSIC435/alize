'use client';

import { useMotionValueEvent, useScroll } from 'framer-motion';
import { useEffect, useRef } from 'react';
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

function syncHeaderThemeFromDom() {
  if (typeof window === 'undefined') {
    return;
  }
  const probeY = Math.min(72, window.innerHeight * 0.12);
  const detected = resolveThemeFromSections(probeY);
  const store = useUIStore.getState();
  if (detected && detected !== store.headerTheme) {
    store.setHeaderTheme(detected);
  }
}

export function ScrollManager() {
  const { scrollY } = useScroll();
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    syncHeaderThemeFromDom();
    window.addEventListener('resize', syncHeaderThemeFromDom, { passive: true });
    return () => {
      window.removeEventListener('resize', syncHeaderThemeFromDom);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useMotionValueEvent(scrollY, 'change', () => {
    if (rafRef.current !== null) {
      return;
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      syncHeaderThemeFromDom();
    });
  });

  return null;
}
