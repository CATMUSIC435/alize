'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/store/useUIStore';

type ResolvedSectionTheme = {
  navTheme: 'light' | 'dark';
  safariColor: string;
};

function rgbToHex(rgb: string): string | null {
  const match = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/u.exec(rgb);
  if (!match) {
    return null;
  }
  const alpha = match[4] === undefined ? 1 : Number(match[4]);
  if (alpha < 0.85) {
    return null;
  }
  const r = Number(match[1]).toString(16).padStart(2, '0');
  const g = Number(match[2]).toString(16).padStart(2, '0');
  const b = Number(match[3]).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

function resolveSectionAtProbe(probeY: number): ResolvedSectionTheme | null {
  const themedNodes = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
  let matched: ResolvedSectionTheme | null = null;

  for (const node of themedNodes) {
    const rect = node.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom > probeY) {
      const attr = node.dataset.navTheme;
      if (attr === 'light' || attr === 'dark') {
        const computedBg = rgbToHex(window.getComputedStyle(node).backgroundColor);
        const fallbackColor = attr === 'light' ? '#0d2d40' : '#f0ebe1';
        matched = {
          navTheme: attr,
          safariColor: computedBg ?? fallbackColor,
        };
      }
    }
  }

  return matched;
}

let lastSafariColor = '';

function syncSafariChromeColor(hexColor: string) {
  if (hexColor === lastSafariColor) {
    return;
  }
  lastSafariColor = hexColor;

  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
  }
  meta.content = hexColor;
  document.documentElement.style.backgroundColor = hexColor;
}

function applyViewportThemes() {
  const headerProbeY = Math.round(Math.min(72, window.innerHeight * 0.12));
  const indicatorProbeY = Math.round(window.innerHeight * 0.72);
  const topSection = resolveSectionAtProbe(headerProbeY);
  const indicatorSection = resolveSectionAtProbe(indicatorProbeY);

  const store = useUIStore.getState();
  if (topSection && topSection.navTheme !== store.headerTheme) {
    store.setHeaderTheme(topSection.navTheme);
  }
  if (topSection) {
    syncSafariChromeColor(topSection.safariColor);
  }
  if (indicatorSection && indicatorSection.navTheme !== store.scrollIndicatorTheme) {
    store.setScrollIndicatorTheme(indicatorSection.navTheme);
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
        lastSafariColor = '';
        syncSafariChromeColor('#f0ebe1');
      };
    }

    return cleanup;
  }, []);

  return null;
}
