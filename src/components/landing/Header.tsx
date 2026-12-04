'use client';

import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { useUIStore } from '@/store/useUIStore';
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

function getScrolledBackdropClass(isScrolled: boolean, isDark: boolean) {
  if (!isScrolled) {
    return 'border-b border-transparent bg-transparent';
  }
  if (isDark) {
    return 'border-b border-[#0D2D40]/10 bg-[#F0EBE1]/82 shadow-[0_8px_28px_rgba(13,45,64,0.06)] backdrop-blur-md';
  }
  return 'border-b border-white/12 bg-[#0D2D40]/55 shadow-[0_8px_28px_rgba(5,12,24,0.18)] backdrop-blur-md';
}

export function Header(props: { alwaysDark?: boolean }) {
  const tAlt = useTranslations('MediaAlt');
  const headerTheme = useUIStore((state) => state.headerTheme);
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const isDark = props.alwaysDark ?? headerTheme === 'dark';
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '';
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 48;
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

  const scrolledBackdropClass = getScrolledBackdropClass(isScrolled, isDark);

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
      className={`pointer-events-none fixed top-0 left-0 z-50 flex w-full items-center justify-between transition-[background-color,border-color,padding,box-shadow,color] duration-500 ${
        isScrolled
          ? 'px-4 py-2.5 pr-[calc(1rem+var(--scrollbar-width,0px))] md:px-8 md:py-3.5 md:pr-[calc(2rem+var(--scrollbar-width,0px))]'
          : 'items-start p-4 pr-[calc(1rem+var(--scrollbar-width,0px))] md:p-8 md:pr-[calc(2rem+var(--scrollbar-width,0px))]'
      } ${scrolledBackdropClass} ${isDark ? 'text-[#0D2D40]' : 'text-white'}`}
    >
      {/* Left side: Logo */}
      <div className="pointer-events-auto ml-2 md:ml-4">
        <Link
          href="/"
          prefetch={false}
          onClick={handleLogoClick}
          aria-label="Home"
          className="block transition-opacity hover:opacity-80"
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
                ? 'w-10 max-w-[40px] md:w-12 md:max-w-[48px]'
                : 'w-12 max-w-[48px] md:w-16 md:max-w-[64px] lg:w-20 lg:max-w-[80px]'
            } ${isDark ? '' : 'brightness-0 drop-shadow-[0_2px_10px_rgba(5,12,24,0.55)] invert'}`}
          />
        </Link>
      </div>

      {/* Right side: Navigation */}
      <NavigationMenu isDark={isDark} isCompact={isScrolled} />
    </motion.header>
  );
}
