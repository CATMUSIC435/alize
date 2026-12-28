'use client';

import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@/components/providers/NavigationProvider';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { useUIStore } from '@/store/useUIStore';
import { inter } from '@/utils/Fonts';
import { resolveHeaderCompactState } from '@/utils/ScrollNav';
import { NavigationMenu } from './NavigationMenu';

function isLenisScrollable(
  value: unknown,
): value is { scrollTo: (target: number, opts?: { duration?: number }) => void } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'scrollTo' in value &&
    typeof value.scrollTo === 'function'
  );
}

async function playVideoSilently(video: HTMLVideoElement) {
  video.muted = true;
  try {
    await video.play();
  } catch {
    // Autoplay may be blocked by browser policy
  }
}

function resolveMobileHeaderHidden(options: {
  scrollY: number;
  delta: number;
  isHidden: boolean;
  isMobile: boolean;
}): boolean {
  if (!options.isMobile || options.scrollY < 80) {
    return false;
  }
  if (options.delta > 8 && options.scrollY > 120) {
    return true;
  }
  if (options.delta < -6) {
    return false;
  }
  return options.isHidden;
}

function getHeaderPaddingClass(isScrolled: boolean): string {
  if (isScrolled) {
    return 'pt-3 pr-[calc(0.75rem+var(--scrollbar-width,0px))] pl-3 sm:pt-3.5 sm:pr-[calc(1.25rem+var(--scrollbar-width,0px))] sm:pl-5 md:pt-4 md:pr-[calc(1.5rem+var(--scrollbar-width,0px))] md:pl-6';
  }
  return 'pt-0 pr-[var(--scrollbar-width,0px)] pl-0';
}

function getCompactBarSurfaceClass(isScrolled: boolean, isDark: boolean) {
  if (!isScrolled) {
    return 'max-w-[1680px] items-center rounded-none border-transparent bg-transparent px-4 py-3.5 shadow-none md:items-start md:px-8 md:py-7';
  }
  if (isDark) {
    return 'max-w-[900px] items-center rounded-xl border-[#0D2D40]/16 bg-[#F0EBE1]/95 px-3.5 py-2 shadow-[0_12px_36px_rgba(13,45,64,0.12)] backdrop-blur-xl sm:px-5 md:rounded-2xl md:px-6 md:py-2.5';
  }
  return 'max-w-[900px] items-center rounded-xl border-white/24 bg-[#0D2D40]/76 px-3.5 py-2 shadow-[0_12px_36px_rgba(5,12,24,0.34)] backdrop-blur-xl sm:px-5 md:rounded-2xl md:px-6 md:py-2.5';
}

function scrollToHeroTop() {
  const heroVideo =
    typeof document === 'undefined' ? null : document.querySelector('video[src*="Continuum"]');
  if (heroVideo instanceof HTMLVideoElement) {
    void playVideoSilently(heroVideo);
  }
  if ('__lenis' in window && isLenisScrollable(window.__lenis)) {
    window.__lenis.scrollTo(0, { duration: 1 });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function ActivePageIndicator(props: { label: string; isScrolled: boolean; isDark: boolean }) {
  return (
    <div
      className={`hidden items-center gap-2.5 overflow-hidden transition-all duration-500 lg:flex ${
        props.isScrolled ? 'max-w-[200px] opacity-100' : 'pointer-events-none max-w-0 opacity-0'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-4 w-px shrink-0 ${props.isDark ? 'bg-[#0D2D40]/18' : 'bg-white/25'}`}
      />
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${props.isDark ? 'bg-[#356963]' : 'bg-[#B2D4CD]'}`}
      />
      <span
        className={`truncate text-[9.5px] font-semibold tracking-[0.18em] uppercase ${
          props.isDark ? 'text-[#0D2D40]/75' : 'text-white/88'
        } ${inter.className}`}
      >
        {props.label}
      </span>
    </div>
  );
}

function resolveActivePageLabel(
  items: { href: string; title: string }[],
  currentPath: string,
): string | null {
  const normalizedCurrent = currentPath.replace(/\/+$/u, '') || '/';
  const match = items.find((item) => {
    const normalizedHref = item.href.replace(/\/+$/u, '') || '/';
    if (normalizedHref === '/') {
      return normalizedCurrent === '/';
    }
    return (
      normalizedCurrent === normalizedHref || normalizedCurrent.startsWith(`${normalizedHref}/`)
    );
  });
  return match?.title ?? null;
}

export function Header(props: { alwaysDark?: boolean }) {
  const tAlt = useTranslations('MediaAlt');
  const locale = useLocale();
  const navigation = useNavigation(locale);
  const headerTheme = useUIStore((state) => state.headerTheme);
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const isMenuOpen = useUIStore((state) => state.isMenuOpen);
  const isDark = props.alwaysDark ?? headerTheme === 'dark';
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '';
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHiddenOnScroll, setIsHiddenOnScroll] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const currentY = window.scrollY;
    lastScrollYRef.current = currentY;
    const next = resolveHeaderCompactState({
      scrollY: currentY,
      isCompact: false,
    });
    setIsScrolled(next);
    setIsHiddenOnScroll(false);
  }, [pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsHiddenOnScroll(false);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = resolveHeaderCompactState({
      scrollY: latest,
      isCompact: isScrolled,
    });
    if (next !== isScrolled) {
      setIsScrolled(next);
    }

    const delta = latest - lastScrollYRef.current;
    lastScrollYRef.current = latest;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const nextHidden = resolveMobileHeaderHidden({
      scrollY: latest,
      delta,
      isHidden: isHiddenOnScroll,
      isMobile,
    });
    if (nextHidden !== isHiddenOnScroll) {
      setIsHiddenOnScroll(nextHidden);
    }
  });

  const handleLogoClick = (e: React.MouseEvent) => {
    if (isHome) {
      e.preventDefault();
      scrollToHeroTop();
    }
  };

  const compactBarSurfaceClass = getCompactBarSurfaceClass(isScrolled, isDark);
  const activePageLabel = resolveActivePageLabel(navigation.items, pathname);
  const isHeaderReady = props.alwaysDark === true || isIntroComplete;
  const isHeaderVisible = isHeaderReady && (!isHiddenOnScroll || isMenuOpen);
  const hiddenOffsetY = isHeaderReady ? -96 : -20;
  const headerPaddingClass = getHeaderPaddingClass(isScrolled);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{
        opacity: isHeaderVisible ? 1 : 0,
        y: isHeaderVisible ? 0 : hiddenOffsetY,
      }}
      transition={{
        duration: isScrolled ? 0.32 : 0.8,
        delay: !isScrolled && !props.alwaysDark ? 0.08 : 0,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${headerPaddingClass}`}
    >
      <div
        className={`flex w-full justify-between border transition-[max-width,padding,border-radius,background-color,border-color,box-shadow,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isHeaderVisible ? 'pointer-events-auto' : 'pointer-events-none'
        } ${compactBarSurfaceClass} ${isDark ? 'text-[#0D2D40]' : 'text-white'}`}
      >
        {/* Left side: Logo + Compact Active Route Indicator */}
        <div
          className={`flex min-w-0 items-center gap-3 transition-[margin] duration-500 ${
            isScrolled ? 'ml-0' : 'ml-0 md:ml-4'
          }`}
        >
          <Link
            href="/"
            prefetch={false}
            onClick={handleLogoClick}
            aria-label="Home"
            className="block shrink-0 transition-opacity hover:opacity-80"
          >
            <Image
              src="/logo-alize.png"
              alt={tAlt('logo_alize')}
              width={140}
              height={172}
              priority
              loading="eager"
              style={{ height: 'auto' }}
              className={`h-auto object-contain transition-[width,filter] duration-500 ${
                isScrolled ? 'w-9 md:w-11' : 'w-11 md:w-16 lg:w-20'
              } ${isDark ? '' : 'brightness-0 drop-shadow-[0_2px_10px_rgba(5,12,24,0.55)] invert'}`}
            />
          </Link>

          {activePageLabel && (
            <ActivePageIndicator label={activePageLabel} isScrolled={isScrolled} isDark={isDark} />
          )}
        </div>

        {/* Right side: Navigation */}
        <NavigationMenu isDark={isDark} isCompact={isScrolled} />
      </div>
    </motion.header>
  );
}
