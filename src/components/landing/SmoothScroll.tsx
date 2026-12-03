'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { routing } from '@/libs/I18nRouting';
import { useUIStore } from '@/store/useUIStore';

const isHomePage = (path: string | null) => {
  if (!path || path === '/') {
    return true;
  }
  const cleanPath = path.replace(/\/+$/u, '');
  return routing.locales.some((loc) => cleanPath === `/${loc}`);
};

function lockPageScroll() {
  const sbWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
  document.documentElement.style.setProperty('--scrollbar-width', `${sbWidth}px`);
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  document.body.style.paddingRight = sbWidth > 0 ? `${sbWidth}px` : '';
}

function unlockPageScroll() {
  document.documentElement.style.setProperty('--scrollbar-width', '0px');
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
}

export function SmoothScroll(props: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const setIsIntroComplete = useUIStore((state) => state.setIsIntroComplete);

  const isHome = isHomePage(pathname);

  // Only skip intro if on non-home pages
  useEffect(() => {
    if (typeof window !== 'undefined' && !isHome) {
      setIsIntroComplete(true);
    }
  }, [isHome, setIsIntroComplete]);

  useEffect(() => {
    // Prevent browser from restoring scroll position midway down the page on reload
    if (typeof window !== 'undefined') {
      window.history.scrollRestoration = 'manual';
    }

    // Use native hardware-accelerated momentum scroll on touch/mobile or reduced-motion devices
    // to eliminate continuous JS RAF overhead and forced reflows while preserving Lenis on desktop
    const isTouchOrReducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(max-width: 767px)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let cleanup: (() => void) | undefined;

    if (isTouchOrReducedMotion) {
      unlockPageScroll();
    } else {
      const lenis = new Lenis({
        lerp: 0.085,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1,
        syncTouch: false,
        autoRaf: true,
      });

      lenisRef.current = lenis;
      if (typeof window !== 'undefined') {
        Reflect.set(window, '__lenis', lenis);
      }

      // Only lock scroll initially if on home page AND intro is not yet completed
      const currentIsHome =
        typeof window === 'undefined' ? isHome : isHomePage(window.location.pathname);
      if (currentIsHome && !useUIStore.getState().isIntroComplete) {
        lenis.stop();
        lockPageScroll();
      } else {
        unlockPageScroll();
        lenis.start();
      }

      const resizeFrame = requestAnimationFrame(() => {
        lenisRef.current?.resize();
      });

      cleanup = () => {
        cancelAnimationFrame(resizeFrame);
        if (typeof window !== 'undefined') {
          Reflect.deleteProperty(window, '__lenis');
        }
        unlockPageScroll();
        lenis.destroy();
        lenisRef.current = null;
      };
    }

    return cleanup;
  }, [isHome]);

  // Sync scroll lock with home intro state
  useEffect(() => {
    if (!lenisRef.current) {
      return;
    }

    if (!isHome || isIntroComplete) {
      unlockPageScroll();
      lenisRef.current.start();
      lenisRef.current.resize();
    } else {
      lockPageScroll();
      lenisRef.current.stop();
    }
  }, [isHome, isIntroComplete]);

  // Reset scroll position on route change
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
      lenisRef.current.resize();
    }
    const timer = setTimeout(() => {
      lenisRef.current?.resize();
    }, 150);
    return () => {
      clearTimeout(timer);
    };
  }, [pathname]);

  return <>{props.children}</>;
}
