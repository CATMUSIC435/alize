'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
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

export function Header(props: { alwaysDark?: boolean }) {
  const tAlt = useTranslations('MediaAlt');
  const headerTheme = useUIStore((state) => state.headerTheme);
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const isDark = props.alwaysDark ?? headerTheme === 'dark';
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '';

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
      className={`pointer-events-none fixed top-0 left-0 z-50 flex w-full items-start justify-between p-4 pr-[calc(1rem+var(--scrollbar-width,0px))] transition-colors duration-700 md:p-8 md:pr-[calc(2rem+var(--scrollbar-width,0px))] ${isDark ? 'text-[#0D2D40]' : 'text-white'}`}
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
            className={`h-auto w-12 max-w-[48px] object-contain transition-[filter] duration-500 md:w-16 md:max-w-[64px] lg:w-20 lg:max-w-[80px] ${isDark ? '' : 'brightness-0 drop-shadow-[0_2px_10px_rgba(5,12,24,0.55)] invert'}`}
          />
        </Link>
      </div>

      {/* Right side: Navigation */}
      <NavigationMenu isDark={isDark} />
    </motion.header>
  );
}
