'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigation } from '@/components/providers/NavigationProvider';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { useUIStore } from '@/store/useUIStore';
import { inter, playfair } from '@/utils/Fonts';
import { RollingNavText } from './RevealText';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

const languages = ['vi', 'en', 'zh'];

type LenisController = {
  start: () => void;
  stop: () => void;
  scrollTo: (target: number | string, opts?: { offset?: number; duration?: number }) => void;
};

function isLenisController(value: unknown): value is LenisController {
  return (
    typeof value === 'object' &&
    value !== null &&
    'start' in value &&
    typeof value.start === 'function' &&
    'stop' in value &&
    typeof value.stop === 'function' &&
    'scrollTo' in value &&
    typeof value.scrollTo === 'function'
  );
}

function getWindowLenis(): LenisController | null {
  if (typeof window === 'undefined' || !('__lenis' in window)) {
    return null;
  }
  const candidate: unknown = window.__lenis;
  return isLenisController(candidate) ? candidate : null;
}

async function playVideoSilently(video: HTMLVideoElement) {
  video.muted = true;
  try {
    await video.play();
  } catch {
    // Autoplay may be blocked by browser policy
  }
}

function isRouteActive(itemHref: string, currentPath: string): boolean {
  const normalizedCurrent = currentPath.replace(/\/+$/u, '') || '/';
  const normalizedHref = itemHref.replace(/\/+$/u, '') || '/';

  if (normalizedHref === '/') {
    return normalizedCurrent === '/';
  }
  if (!normalizedHref.startsWith('/')) {
    return false;
  }
  return normalizedCurrent === normalizedHref || normalizedCurrent.startsWith(`${normalizedHref}/`);
}

export function MenuOverlay() {
  const tMenu = useTranslations('Menu');
  const locale = useLocale();
  const pathname = usePathname();
  const navigation = useNavigation(locale);
  const isMenuOpen = useUIStore((state) => state.isMenuOpen);
  const setIsMenuOpen = useUIStore((state) => state.setIsMenuOpen);

  const menuItems = navigation.items;

  const activeRouteIndex = useMemo(() => {
    const idx = menuItems.findIndex((item) => isRouteActive(item.href, pathname));
    return Math.max(idx, 0);
  }, [menuItems, pathname]);

  const [mounted, setMounted] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number>(activeRouteIndex);

  useEffect(() => {
    setMounted(true);
    return () => {
      document.body.style.overflow = '';
      getWindowLenis()?.start();
    };
  }, []);

  // Auto close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname, setIsMenuOpen]);

  // Sync spotlight preview to the active route whenever menu opens or route changes
  useEffect(() => {
    if (isMenuOpen) {
      setHoveredIndex(activeRouteIndex);
    }
  }, [isMenuOpen, activeRouteIndex]);

  // Lock body scroll, pause Lenis, and handle Escape key when menu is active
  useEffect(() => {
    let cleanup: (() => void) | undefined;

    if (isMenuOpen) {
      getWindowLenis()?.stop();
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsMenuOpen(false);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      cleanup = () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    return () => {
      cleanup?.();
    };
  }, [isMenuOpen, setIsMenuOpen]);

  const handleItemClick = (href: string) => {
    setIsMenuOpen(false);

    if (href === '/') {
      if (pathname === '/' || pathname === '') {
        const heroVideo =
          typeof document === 'undefined'
            ? null
            : document.querySelector('video[src*="Continuum"]');
        if (heroVideo instanceof HTMLVideoElement) {
          void playVideoSilently(heroVideo);
        }
        const lenis = getWindowLenis();
        if (lenis) {
          lenis.scrollTo(0, { duration: 1 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } else if (href.includes('#')) {
      const hash = href.slice(href.indexOf('#'));
      if (pathname === '/' || pathname === '') {
        setTimeout(() => {
          const lenis = getWindowLenis();
          if (lenis) {
            lenis.scrollTo(hash, { offset: -40, duration: 1.5 });
          } else {
            const el = document.querySelector(hash);
            el?.scrollIntoView({ behavior: 'smooth' });
          }
        }, 150);
      }
    }
  };

  const fallbackItem = {
    id: 'home',
    href: '/',
    number: '01',
    title: tMenu('home'),
    sub: tMenu('home_sub'),
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1400',
    enabled: true,
    showInFooter: false,
    isExternal: false,
  };

  const activeItem = menuItems[hoveredIndex] ?? menuItems[0] ?? fallbackItem;

  if (!mounted) {
    return null;
  }

  return createPortal(
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
        getWindowLenis()?.start();
      }}
    >
      {isMenuOpen && (
        <motion.dialog
          open
          id="alize-menu-overlay"
          key="menu-overlay"
          aria-modal="true"
          aria-label="Site Navigation"
          data-lenis-prevent="true"
          initial={{ y: '-140%' }}
          animate={{
            y: '0%',
            transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
          }}
          exit={{
            y: '-140%',
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          }}
          style={{ willChange: 'transform' }}
          className="bg-textured-sand pointer-events-auto fixed inset-0 z-[9999] m-0 h-full max-h-none w-full max-w-none border-0 p-0 text-[#0D2D40] select-none"
        >
          {/* Leading SVG Wave Lines Curtain - 100% GPU-accelerated horizontal flow with 0% CPU overhead */}
          <div className="pointer-events-none absolute bottom-0 left-0 z-30 w-full translate-y-[96%] overflow-visible leading-none">
            <div className="relative h-20 w-full overflow-hidden sm:h-28 md:h-32">
              <motion.div
                className="flex w-[200%] shrink-0"
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                style={{ willChange: 'transform' }}
              >
                <svg
                  viewBox="0 0 2880 140"
                  fill="none"
                  preserveAspectRatio="none"
                  className="h-20 w-full sm:h-28 md:h-32"
                >
                  <path
                    d="M 0,0 L 2880,0 L 2880,45 C 2640,10 2400,95 2160,55 C 1920,10 1680,95 1440,45 C 1200,10 960,95 720,55 C 480,10 240,95 0,45 Z"
                    fill="#F0EBE1"
                  />
                  <path
                    d="M 0,45 C 240,95 480,10 720,55 C 960,95 1200,10 1440,45 C 1680,95 1920,10 2160,55 C 2400,95 2640,10 2880,45"
                    stroke="#356963"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 0,65 C 260,110 520,30 780,72 C 1040,115 1260,35 1440,65 C 1700,110 1960,30 2220,72 C 2480,115 2700,35 2880,65"
                    stroke="#B2D4CD"
                    strokeWidth="1.8"
                    strokeDasharray="8 8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 0,85 C 220,50 460,120 700,80 C 940,45 1180,115 1440,85 C 1660,50 1900,120 2140,80 C 2380,45 2620,115 2880,85"
                    stroke="#356963"
                    strokeWidth="1.2"
                    strokeOpacity="0.5"
                  />
                  <path
                    d="M 0,105 C 280,135 560,75 840,110 C 1120,70 1300,130 1440,105 C 1720,135 2000,75 2280,110 C 2560,70 2740,130 2880,105"
                    stroke="#B2D4CD"
                    strokeWidth="1"
                    strokeOpacity="0.45"
                    strokeDasharray="4 6"
                  />
                </svg>
              </motion.div>
            </div>
          </div>

          {/* Right-Side Atmospheric Blurred Hover Backdrop (Desktop) */}
          <div
            aria-hidden="true"
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.42) 30%, rgba(0, 0, 0, 0.9) 70%, black 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.42) 30%, rgba(0, 0, 0, 0.9) 70%, black 100%)',
            }}
            className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[64%] overflow-hidden select-none lg:block"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1.01 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <Image
                  src={activeItem.image}
                  alt=""
                  fill
                  sizes="64vw"
                  className="scale-[1.03] object-cover opacity-[0.62] blur-[1.5px] brightness-[1.06] saturate-[0.98]"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Subtle Ambient Undulating Ocean Wave Lines in Menu Background */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-25 select-none">
            <svg
              viewBox="0 0 1440 900"
              fill="none"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <path
                d="M 0,220 C 360,160 720,300 1080,220 C 1260,180 1380,240 1440,210"
                stroke="#356963"
                strokeWidth="1.5"
                strokeDasharray="4 8"
              />
              <path
                d="M 0,520 C 320,590 680,450 1020,530 C 1240,580 1360,500 1440,540"
                stroke="#B2D4CD"
                strokeWidth="1.2"
              />
              <path
                d="M 0,780 C 400,720 800,840 1150,760 C 1300,730 1400,790 1440,770"
                stroke="#356963"
                strokeWidth="1"
                strokeOpacity="0.4"
              />
            </svg>
          </div>

          {/* Inner Content Container - Viewport fitted on desktop, cleanly scrollable on compact devices */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-x-hidden overflow-y-auto">
            {/* TOP HEADER ROW - COLOR-UNIFIED WITH SAND BACKGROUND */}
            <div className="max-lg:bg-textured-sand/95 sticky top-0 z-50 flex w-full shrink-0 items-center justify-between px-6 py-3 max-lg:backdrop-blur-sm sm:px-10 md:px-14 lg:bg-transparent lg:py-4">
              {/* Left Brand Identity */}
              <div className="flex items-center">
                <Link
                  href="/"
                  prefetch={false}
                  aria-label="Alizé Residence"
                  onClick={() => {
                    handleItemClick('/');
                  }}
                  className="block transition-opacity hover:opacity-80"
                >
                  <Image
                    src="/logo-alize.png"
                    alt="Alizé Logo"
                    width={80}
                    height={160}
                    style={{ height: 'auto' }}
                    className="h-auto w-12 max-w-[48px] object-contain sm:w-14 sm:max-w-[56px] md:w-16 md:max-w-[64px] lg:w-20 lg:max-w-[80px]"
                  />
                </Link>
              </div>

              {/* Right Close Button with Magnetic Circular Border */}
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  aria-label={tMenu('close')}
                  onClick={() => {
                    setIsMenuOpen(false);
                  }}
                  className="group flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md px-1 text-[#0D2D40]/80 transition-colors hover:text-[#0D2D40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                >
                  <span
                    className={`text-[11px] font-bold tracking-[0.2em] uppercase transition-colors group-hover:text-[#356963] md:text-xs ${inter.className}`}
                  >
                    {tMenu('close')}
                  </span>
                  <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#0D2D40]/25 transition-all duration-300 group-hover:rotate-90 group-hover:border-[#356963] group-hover:bg-white/60">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-[#0D2D40] transition-colors group-hover:text-[#356963]"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </div>
                </button>
              </div>
            </div>

            {/* MAIN MENU BODY: DUAL COLUMN MAGAZINE SPREAD */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1550px] flex-1 flex-col justify-center px-6 py-4 sm:px-10 md:px-14 lg:flex-row lg:items-center lg:gap-12 xl:gap-20 2xl:gap-24">
              {/* LEFT COLUMN: LARGE NUMBERED EDITORIAL NAVIGATION (60%) */}
              <nav
                aria-label="Main Navigation"
                className="flex w-full flex-col justify-center lg:w-[60%]"
              >
                <motion.ul
                  initial="initial"
                  animate="animate"
                  variants={{
                    animate: {
                      transition: {
                        staggerChildren: 0.04,
                        delayChildren: 0.18,
                      },
                    },
                  }}
                  onMouseLeave={() => {
                    setHoveredIndex(activeRouteIndex);
                  }}
                  className="flex flex-col space-y-1.5 sm:space-y-2 lg:space-y-1.5 xl:space-y-2"
                >
                  {menuItems.map((item, index) => {
                    const isHovered = hoveredIndex === index;
                    const isCurrentRoute = isRouteActive(item.href, pathname);
                    let subtitleMotionClass = 'opacity-0';
                    if (isHovered) {
                      subtitleMotionClass = 'translate-x-2 opacity-90';
                    } else if (isCurrentRoute) {
                      subtitleMotionClass = 'opacity-65';
                    }

                    const itemContent = (
                      <>
                        <div className="flex items-center gap-3 transition-transform duration-500 ease-out group-hover:translate-x-2 md:gap-4">
                          {/* Number badge */}
                          <span
                            className={`text-[11px] font-bold tracking-[0.2em] transition-colors duration-300 md:text-xs ${
                              isHovered || isCurrentRoute ? 'text-[#356963]' : 'text-[#0D2D40]/60'
                            } ${inter.className}`}
                          >
                            {item.number}
                          </span>

                          {/* Animated SVG Wave Ripple Indicator */}
                          <div
                            className={`flex items-center overflow-hidden transition-all duration-500 ease-out ${
                              isHovered ? 'w-6 opacity-100 md:w-8' : 'w-0 opacity-0'
                            }`}
                          >
                            <svg
                              viewBox="0 0 36 10"
                              fill="none"
                              className="h-2.5 w-6 shrink-0 text-[#356963] md:w-8"
                            >
                              <path
                                d="M 0,5 C 4.5,1 9,9 13.5,5 C 18,1 22.5,9 27,5 C 31.5,1 36,9 40,5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            </svg>
                          </div>

                          {/* Title */}
                          <h2
                            className={`text-lg leading-[1.15] font-medium tracking-tight uppercase transition-colors duration-300 sm:text-xl md:text-2xl lg:text-[26px] xl:text-[31px] 2xl:text-[36px] ${
                              isHovered || isCurrentRoute ? 'text-[#356963]' : 'text-[#0D2D40]'
                            } ${playfair.className}`}
                          >
                            <RollingNavText text={item.title} isHovered={isHovered} />
                          </h2>

                          {/* Subtle Active Route Pill */}
                          {isCurrentRoute && (
                            <span
                              className={`hidden items-center gap-1.5 rounded-full border border-[#356963]/35 bg-[#B2D4CD]/30 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-[#356963] uppercase sm:inline-flex ${inter.className}`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-[#356963]" />
                              {tMenu('current_page')}
                            </span>
                          )}
                        </div>

                        {/* Subtitle */}
                        {item.sub && (
                          <div
                            className={`mt-0.5 pl-6 transition-all duration-300 md:pl-9 ${subtitleMotionClass}`}
                          >
                            <span
                              className={`block text-[10px] font-semibold tracking-[0.16em] text-[#356963] uppercase md:text-[11px] ${inter.className}`}
                            >
                              {item.sub}
                            </span>
                          </div>
                        )}
                      </>
                    );

                    return (
                      <motion.li
                        key={item.id}
                        variants={{
                          initial: { y: 18, opacity: 0 },
                          animate: {
                            y: 0,
                            opacity: 1,
                            transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
                          },
                        }}
                        onMouseEnter={() => {
                          setHoveredIndex(index);
                        }}
                        onFocus={() => {
                          setHoveredIndex(index);
                        }}
                        className="group relative cursor-pointer"
                      >
                        {item.isExternal ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              setIsMenuOpen(false);
                            }}
                            className="flex w-full flex-col items-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356963]"
                          >
                            {itemContent}
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            prefetch={false}
                            aria-current={isCurrentRoute ? 'page' : undefined}
                            onClick={() => {
                              handleItemClick(item.href);
                            }}
                            className="flex w-full flex-col items-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356963]"
                          >
                            {itemContent}
                          </Link>
                        )}
                      </motion.li>
                    );
                  })}
                </motion.ul>

                {/* COMPACT MOBILE / TABLET CONCIERGE & LANGUAGE CARD */}
                <div className="mt-6 lg:hidden">
                  <div className="bg-[#0D2D40]/14 p-[1px]" style={{ clipPath: clipPathPolygon }}>
                    <div
                      className="flex flex-col space-y-2.5 bg-[#F8F5EE] p-4 sm:p-5"
                      style={{ clipPath: clipPathPolygon }}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`text-[11px] font-semibold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tMenu('inquiry')}
                        </span>
                        <a
                          href={`tel:${navigation.contact.phone}`}
                          className={`inline-flex min-h-[36px] items-center text-xs font-bold tracking-[0.12em] text-[#356963] ${inter.className}`}
                        >
                          {navigation.contact.displayPhone}
                        </a>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`text-[11px] font-semibold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tMenu('email')}
                        </span>
                        <a
                          href={`mailto:${navigation.contact.email}`}
                          className={`inline-flex min-h-[36px] items-center text-xs font-bold tracking-[0.08em] text-[#0D2D40] ${inter.className}`}
                        >
                          {navigation.contact.email}
                        </a>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#0D2D40]/12 pt-2.5">
                        <span
                          className={`text-[11px] font-semibold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tMenu('language')}
                        </span>
                        <div className="flex items-center gap-2">
                          {languages.map((l) => {
                            const isActive = l === locale;
                            return (
                              <Link
                                key={l}
                                href={pathname}
                                locale={l}
                                prefetch={false}
                                onClick={() => {
                                  setIsMenuOpen(false);
                                }}
                                className={`inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase transition-all ${
                                  isActive
                                    ? 'border border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1] shadow-sm'
                                    : 'border border-[#0D2D40]/18 bg-white/70 text-[#0D2D40]/80 hover:border-[#356963] hover:text-[#356963]'
                                } ${inter.className}`}
                                style={{ clipPath: dropdownClip }}
                              >
                                {l}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </nav>

              {/* RIGHT COLUMN: EDITORIAL SPOTLIGHT & CONCIERGE OVER BLURRED BACKDROP (40%) */}
              <div className="mt-6 hidden w-full flex-col lg:mt-0 lg:flex lg:w-[40%] xl:w-[38%]">
                <div className="relative flex flex-col border-l border-[#356963]/40 py-4 pl-10 [text-shadow:0_1px_14px_rgba(246,240,230,0.95),0_0_24px_rgba(246,240,230,0.85)] xl:pl-14">
                  {/* Top Tagline & Oversized Editorial Index */}
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-2 w-2 items-center justify-center">
                      <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#356963] opacity-60" />
                      <span className="relative h-1.5 w-1.5 rounded-full bg-[#356963]" />
                    </span>
                    <span
                      className={`text-[11px] font-bold tracking-[0.2em] text-[#356963] uppercase ${inter.className}`}
                    >
                      {navigation.tagline}
                    </span>
                  </div>

                  {/* Active Hover Item Editorial Echo */}
                  <div className="mt-5 min-h-[124px] xl:min-h-[136px]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeItem.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`text-5xl leading-none font-light tracking-tight text-[#356963]/65 xl:text-6xl ${playfair.className}`}
                          >
                            {activeItem.number}
                          </span>
                          <span
                            className={`text-[11px] font-bold tracking-[0.22em] text-[#0D2D40]/70 uppercase ${inter.className}`}
                          >
                            / {menuItems.length.toString().padStart(2, '0')}
                          </span>
                        </div>

                        <h3
                          className={`mt-3 text-2xl leading-tight font-medium tracking-wide text-[#0D2D40] uppercase xl:text-[28px] ${playfair.className}`}
                        >
                          {activeItem.title}
                        </h3>

                        {activeItem.sub && (
                          <p
                            className={`mt-1.5 text-[11px] leading-relaxed font-semibold tracking-[0.16em] text-[#356963] uppercase ${inter.className}`}
                          >
                            {activeItem.sub}
                          </p>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Sculpted Wave Divider */}
                  <svg
                    width="140"
                    height="12"
                    viewBox="0 0 140 12"
                    fill="none"
                    aria-hidden="true"
                    className="my-6 text-[#356963]/65"
                  >
                    <path
                      d="M 1 6 C 24 1, 46 11, 70 6 C 94 1, 116 11, 139 6"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Elevated Concierge Contact Hierarchy */}
                  <div className="flex flex-col space-y-5">
                    <div>
                      <span
                        className={`block text-[11px] font-bold tracking-[0.2em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                      >
                        {tMenu('inquiry')}
                      </span>
                      <a
                        href={`tel:${navigation.contact.phone}`}
                        className={`mt-1 inline-block text-2xl font-medium tracking-wider text-[#0D2D40] transition-colors hover:text-[#356963] xl:text-[30px] ${playfair.className}`}
                      >
                        {navigation.contact.displayPhone}
                      </a>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-[#0D2D40]/12 pt-4">
                      <div>
                        <span
                          className={`block text-[11px] font-bold tracking-[0.2em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tMenu('email')}
                        </span>
                        <a
                          href={`mailto:${navigation.contact.email}`}
                          className={`mt-1 inline-block text-xs font-semibold tracking-[0.12em] text-[#0D2D40] transition-colors hover:text-[#356963] xl:text-[13px] ${inter.className}`}
                        >
                          {navigation.contact.email}
                        </a>
                      </div>

                      <div>
                        <span
                          className={`block text-[11px] font-bold tracking-[0.2em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tMenu('location_label')}
                        </span>
                        <a
                          href={navigation.contact.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-1 inline-flex items-center gap-1.5 text-xs leading-relaxed font-medium tracking-[0.04em] text-[#0D2D40]/85 transition-colors hover:text-[#356963] xl:text-[13px] ${inter.className}`}
                        >
                          <span>{navigation.contact.address}</span>
                          <span className="text-[11px] text-[#356963]">↗</span>
                        </a>
                      </div>
                    </div>

                    {/* Refined Language Selector */}
                    <div className="flex items-center justify-between border-t border-[#0D2D40]/12 pt-5">
                      <span
                        className={`text-[11px] font-bold tracking-[0.2em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                      >
                        {tMenu('language')}
                      </span>
                      <div className="flex items-center gap-2">
                        {languages.map((l) => {
                          const isActive = l === locale;
                          return (
                            <Link
                              key={l}
                              href={pathname}
                              locale={l}
                              prefetch={false}
                              onClick={() => {
                                setIsMenuOpen(false);
                              }}
                              className={`inline-flex min-h-[36px] min-w-[42px] cursor-pointer items-center justify-center px-3 py-1.5 text-[11px] font-bold tracking-[0.16em] uppercase transition-all ${
                                isActive
                                  ? 'border border-[#0D2D40] bg-[#0D2D40] text-[#B2D4CD] shadow-sm'
                                  : 'border border-[#0D2D40]/20 bg-[#F8F5EE]/75 text-[#0D2D40]/85 backdrop-blur-sm hover:border-[#356963] hover:bg-[#F8F5EE] hover:text-[#356963]'
                              } ${inter.className}`}
                              style={{ clipPath: dropdownClip }}
                            >
                              {l}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.dialog>
      )}
    </AnimatePresence>,
    document.body,
  );
}
