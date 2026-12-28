'use client';

import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';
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

function getCompactBarSurfaceClass(isScrolled: boolean, isDark: boolean) {
  if (!isScrolled) {
    return 'max-w-[1680px] items-start rounded-none border-transparent bg-transparent px-4 py-4 shadow-none md:px-8 md:py-7';
  }
  if (isDark) {
    return 'max-w-[900px] items-center rounded-xl border-[#0D2D40]/12 bg-[#F0EBE1]/88 px-3.5 py-2 shadow-[0_12px_36px_rgba(13,45,64,0.1)] backdrop-blur-md sm:px-5 md:rounded-2xl md:px-6 md:py-2.5';
  }
  return 'max-w-[900px] items-center rounded-xl border-white/22 bg-[#0D2D40]/56 px-3.5 py-2 shadow-[0_12px_36px_rgba(5,12,24,0.28)] backdrop-blur-md sm:px-5 md:rounded-2xl md:px-6 md:py-2.5';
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
  const isDark = props.alwaysDark ?? headerTheme === 'dark';
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '';
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const next = resolveHeaderCompactState({
      scrollY: window.scrollY,
      isCompact: false,
    });
    setIsScrolled(next);
  }, [pathname]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = resolveHeaderCompactState({
      scrollY: latest,
      isCompact: isScrolled,
    });
    if (next !== isScrolled) {
      setIsScrolled(next);
    }
  });

  const handleLogoClick = (e: React.MouseEvent) => {
    if (isHome) {
      e.preventDefault();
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
  };

  const compactBarSurfaceClass = getCompactBarSurfaceClass(isScrolled, isDark);
  const activePageLabel = resolveActivePageLabel(navigation.items, pathname);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{
        opacity: props.alwaysDark || isIntroComplete ? 1 : 0,
        y: props.alwaysDark || isIntroComplete ? 0 : -20,
      }}
      transition={{
        duration: 0.8,
        delay: props.alwaysDark ? 0 : 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isScrolled
          ? 'pt-3 pr-[calc(0.75rem+var(--scrollbar-width,0px))] pl-3 sm:pt-3.5 sm:pr-[calc(1.25rem+var(--scrollbar-width,0px))] sm:pl-5 md:pt-4 md:pr-[calc(1.5rem+var(--scrollbar-width,0px))] md:pl-6'
          : 'pt-0 pr-[var(--scrollbar-width,0px)] pl-0'
      }`}
    >
      <div
        className={`pointer-events-auto flex w-full justify-between border transition-[max-width,padding,border-radius,background-color,border-color,box-shadow,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${compactBarSurfaceClass} ${
          isDark ? 'text-[#0D2D40]' : 'text-white'
        }`}
      >
        {/* Left side: Logo + Compact Active Route Indicator */}
        <div
          className={`flex min-w-0 items-center gap-3 transition-[margin] duration-500 ${
            isScrolled ? 'ml-0' : 'ml-2 md:ml-4'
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
              width={80}
              height={160}
              priority
              loading="eager"
              style={{ height: 'auto' }}
              className={`h-auto object-contain transition-all duration-500 ${
                isScrolled
                  ? 'w-9 max-w-[36px] md:w-11 md:max-w-[44px]'
                  : 'w-12 max-w-[48px] md:w-16 md:max-w-[64px] lg:w-20 lg:max-w-[80px]'
              } ${isDark ? '' : 'brightness-0 drop-shadow-[0_2px_10px_rgba(5,12,24,0.55)] invert'}`}
            />
          </Link>

          {activePageLabel && (
            <div
              className={`hidden items-center gap-2.5 overflow-hidden transition-all duration-500 lg:flex ${
                isScrolled ? 'max-w-[200px] opacity-100' : 'pointer-events-none max-w-0 opacity-0'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-4 w-px shrink-0 ${isDark ? 'bg-[#0D2D40]/18' : 'bg-white/25'}`}
              />
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${isDark ? 'bg-[#356963]' : 'bg-[#B2D4CD]'}`}
              />
              <span
                className={`truncate text-[9.5px] font-semibold tracking-[0.18em] uppercase ${
                  isDark ? 'text-[#0D2D40]/75' : 'text-white/88'
                } ${inter.className}`}
              >
                {activePageLabel}
              </span>
            </div>
          )}
        </div>

        {/* Right side: Navigation */}
        <NavigationMenu isDark={isDark} isCompact={isScrolled} />
      </div>
    </motion.header>
  );
}
