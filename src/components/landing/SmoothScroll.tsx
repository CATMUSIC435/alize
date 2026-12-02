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
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenis.start();
    }

    const resizeTimer = setTimeout(() => {
      lenisRef.current?.resize();
    }, 300);

    return () => {
      clearTimeout(resizeTimer);
      if (typeof window !== 'undefined') {
        Reflect.deleteProperty(window, '__lenis');
      }
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isHome]);

  // Sync scroll lock with home intro state
  useEffect(() => {
    if (!lenisRef.current) {
      return;
    }

    if (!isHome || isIntroComplete) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenisRef.current.start();
      lenisRef.current.resize();
    } else {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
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
