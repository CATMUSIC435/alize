'use client';

import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Env } from '@/libs/Env';
import { useUIStore } from '@/store/useUIStore';

function subscribeVideoEligibility(onStoreChange: () => void) {
  return () => {
    void onStoreChange;
  };
}

function hasWebkitPresentationMode(
  video: HTMLVideoElement,
): video is HTMLVideoElement & { webkitSetPresentationMode: (mode: string) => void } {
  return (
    'webkitSetPresentationMode' in video && typeof video.webkitSetPresentationMode === 'function'
  );
}

function hasWebkitExitFullscreen(
  video: HTMLVideoElement,
): video is HTMLVideoElement & { webkitExitFullscreen: () => void } {
  return 'webkitExitFullscreen' in video && typeof video.webkitExitFullscreen === 'function';
}

async function safePlayVideo(video: HTMLVideoElement): Promise<boolean> {
  try {
    await video.play();
    return true;
  } catch {
    return false;
  }
}

function checkVideoEligibility(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';

  // In-app browsers (specifically Zalo, Facebook, Instagram, Line, etc.) where inline video is hijacked to native fullscreen
  const isRestrictedInApp = /zalo|fban|fbav|instagram|line|micromessenger|tiktok|bytedance/iu.test(
    ua,
  );
  if (isRestrictedInApp) {
    return false;
  }

  // On iOS, check for in-app webview wrappers that lack standard browser tokens
  const isIOS =
    /iPad|iPhone|iPod/u.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) {
    const isIOSChrome = /crios/iu.test(ua);
    const isIOSFirefox = /fxios/iu.test(ua);
    const isIOSSafari = /safari/iu.test(ua) && /version/iu.test(ua);

    if (!isIOSChrome && !isIOSFirefox && !isIOSSafari) {
      return false;
    }
  }

  return true;
}

function getVideoSnapshot() {
  return checkVideoEligibility();
}

function getServerSnapshot() {
  return false;
}

export function BackgroundAnimation() {
  const setIsIntroComplete = useUIStore((state) => state.setIsIntroComplete);
  const heroMode = useUIStore((state) => state.heroMode);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [hasRequestedNight, setHasRequestedNight] = useState(false);
  const canPlayVideo = useSyncExternalStore(
    subscribeVideoEligibility,
    getVideoSnapshot,
    getServerSnapshot,
  );

  // Defer downloading the 4MB hero video until after initial load so LCP and Speed Index stay fast
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cleanup: (() => void) | undefined;

    if (canPlayVideo) {
      const activateVideo = () => {
        timer = setTimeout(() => {
          setShouldLoadVideo(true);
        }, 300);
      };

      if (document.readyState === 'complete') {
        activateVideo();
      } else {
        window.addEventListener('load', activateVideo, { once: true });
        cleanup = () => {
          window.removeEventListener('load', activateVideo);
        };
      }
    }

    return () => {
      cleanup?.();
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [canPlayVideo]);

  useEffect(() => {
    if (heroMode === 'night') {
      setHasRequestedNight(true);
    }
  }, [heroMode]);

  const [isOverlayMounted, setIsOverlayMounted] = useState(true);

  useEffect(() => {
    let revealTimer: ReturnType<typeof setTimeout> | undefined;
    let unmountTimer: ReturnType<typeof setTimeout> | undefined;

    if (typeof window !== 'undefined') {
      const isDev = Env.NODE_ENV === 'development';
      const seen = !isDev && sessionStorage.getItem('alize_intro_seen') === 'true';
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (window.innerWidth < 768 || seen || reducedMotion) {
        setIsIntroComplete(true);
        setIsOverlayMounted(false);
      } else {
        // Trigger hero typography & header reveal right as the arch sweeps past center (no dead pause)
        revealTimer = setTimeout(() => {
          setIsIntroComplete(true);
          sessionStorage.setItem('alize_intro_seen', 'true');
        }, 3050);

        unmountTimer = setTimeout(() => {
          setIsOverlayMounted(false);
        }, 3650);
      }
    }

    return () => {
      if (revealTimer) {
        clearTimeout(revealTimer);
      }
      if (unmountTimer) {
        clearTimeout(unmountTimer);
      }
    };
  }, [setIsIntroComplete]);

  // Initialize video silently when eligible (Desktop, Chrome mobile, Safari mobile); strictly enforce inline playback
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const video = videoRef.current;

    if (canPlayVideo && shouldLoadVideo && video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('muted', '');

      // WebKit iOS presentation mode enforcement (strictly prevent native fullscreen takeover)
      if (hasWebkitPresentationMode(video)) {
        video.webkitSetPresentationMode('inline');
      }

      const enforceInline = (e?: Event) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (hasWebkitExitFullscreen(video)) {
          video.webkitExitFullscreen();
        }
        if (hasWebkitPresentationMode(video)) {
          video.webkitSetPresentationMode('inline');
        }
      };

      video.addEventListener('webkitbeginfullscreen', enforceInline);
      video.addEventListener('webkitpresentationmodechanged', enforceInline);

      const tryPlay = async () => {
        if (video.paused && useUIStore.getState().heroMode === 'day') {
          await safePlayVideo(video);
        }
      };

      // Initial silent autoplay on mount; if mobile policy defers it, play on first gentle interaction
      const initPlay = async () => {
        const played = await safePlayVideo(video);
        if (!played) {
          window.addEventListener('touchstart', tryPlay, { once: true, passive: true });
          window.addEventListener('scroll', tryPlay, { once: true, passive: true });
        }
      };
      void initPlay();

      cleanup = () => {
        video.removeEventListener('webkitbeginfullscreen', enforceInline);
        video.removeEventListener('webkitpresentationmodechanged', enforceInline);
        window.removeEventListener('touchstart', tryPlay);
        window.removeEventListener('scroll', tryPlay);
      };
    }

    return () => {
      cleanup?.();
    };
  }, [canPlayVideo, shouldLoadVideo]);

  const { scrollY } = useScroll();

  const heroThresholdRef = useRef(2700);
  const [heroHideThreshold, setHeroHideThreshold] = useState(2700);

  useEffect(() => {
    const updateThreshold = () => {
      const isMobile = window.innerWidth < 768;
      // Keep Hero background 100% visible until SecondSection's 2:1 semi-circle arch has fully cleared the viewport
      const headerHeight = isMobile ? window.innerHeight * 1.65 : window.innerHeight * 2;
      const archHeight = window.innerWidth * 0.5;
      const threshold = Math.round(headerHeight + archHeight + 120);
      heroThresholdRef.current = threshold;
      setHeroHideThreshold(threshold);
    };
    updateThreshold();
    window.addEventListener('resize', updateThreshold, { passive: true });
    return () => {
      window.removeEventListener('resize', updateThreshold);
    };
  }, []);

  // Pause video and hide background when scrolled past hero section to eliminate scroll lag
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    if (canPlayVideo && shouldLoadVideo) {
      const handleResume = async () => {
        if (videoRef.current && useUIStore.getState().heroMode === 'day') {
          videoRef.current.muted = true;
          await safePlayVideo(videoRef.current);
        }
      };

      const startPlayback = async (video: HTMLVideoElement) => {
        video.muted = true;
        const played = await safePlayVideo(video);
        if (!played) {
          window.addEventListener('touchstart', handleResume, { once: true, passive: true });
          window.addEventListener('scroll', handleResume, { once: true, passive: true });
        }
      };

      const checkAndToggle = (latest: number) => {
        const video = videoRef.current;
        if (!video) {
          return;
        }

        const isPastHero = latest > heroThresholdRef.current;
        const isDay = useUIStore.getState().heroMode === 'day';

        if (isPastHero || !isDay) {
          if (!video.paused) {
            video.pause();
          }
        } else if (video.paused && isDay) {
          void startPlayback(video);
        }
      };

      // Check immediately on mount or when heroMode changes
      checkAndToggle(scrollY.get());
      unsubscribe = scrollY.on('change', checkAndToggle);
    }

    return () => {
      unsubscribe?.();
    };
  }, [scrollY, canPlayVideo, shouldLoadVideo, heroMode]);

  // Direct numeric range transforms to avoid layout queries during scroll
  const y = useTransform(scrollY, [0, 1200], ['0%', '-15%']);
  const scaleOnScroll = useTransform(scrollY, [0, 1200], [1, 1.35]);
  // Stay 100% opaque while SecondSection's semi-circle arch glides over the Hero; hide only after solid coverage
  const backgroundVisibility = useTransform(scrollY, (v) =>
    v > heroHideThreshold ? 'hidden' : 'visible',
  );

  return (
    <>
      {/* 1. Persistent Background Image/Video (Stays behind all sections at z-0) */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 h-[120vh] w-full max-w-full overflow-hidden bg-[#0D2D40]"
        style={{
          y,
          visibility: backgroundVisibility,
          willChange: 'transform',
        }}
      >
        <div className="relative h-full w-full max-w-full overflow-hidden">
          {/* Zoom in on scroll */}
          <motion.div
            className="absolute inset-0 h-full w-full max-w-full overflow-hidden"
            style={{ scale: scaleOnScroll, willChange: 'transform' }}
          >
            {/* Day Video Mode (Continuum South Tower) */}
            <motion.div
              className="absolute inset-0 h-full w-full max-w-full overflow-hidden"
              initial={false}
              animate={{ opacity: heroMode === 'day' ? 1 : 0 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
            >
              {/* First-frame poster of Continuum-South-Tower.mp4 prevents scene pop-in during arch reveal */}
              <Image
                src="/hero-poster.webp"
                alt="Alizé Residence Đà Nẵng — Căn hộ biển Mỹ Khê ban ngày"
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
                className="pointer-events-none block h-full w-full object-cover object-center brightness-[1.05] contrast-[1.02] select-none"
              />
              {canPlayVideo && shouldLoadVideo && (
                <video
                  ref={videoRef}
                  src="/Continuum-South-Tower.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls={false}
                  controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                  tabIndex={-1}
                  aria-hidden="true"
                  onPlaying={() => {
                    setIsVideoPlaying(true);
                  }}
                  {...({
                    'webkit-playsinline': 'true',
                    'x5-playsinline': 'true',
                    'x5-video-player-type': 'h5-page',
                    'x5-video-player-fullscreen': 'false',
                  } as Record<string, string>)}
                  disablePictureInPicture
                  disableRemotePlayback
                  preload="metadata"
                  style={{
                    width: '100%',
                    height: '100%',
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'cover',
                    pointerEvents: 'none',
                  }}
                  className={`pointer-events-none absolute inset-0 block h-full max-h-full w-full max-w-full object-cover object-center brightness-[1.05] contrast-[1.02] transition-opacity duration-500 select-none ${isVideoPlaying ? 'opacity-100' : 'opacity-0'}`}
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 md:from-black/40 md:to-black/20" />
            </motion.div>

            {/* Night Villa Image */}
            <motion.div
              className="absolute inset-0 h-full w-full"
              initial={false}
              animate={{ opacity: heroMode === 'night' ? 1 : 0 }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
            >
              {(hasRequestedNight || heroMode === 'night') && (
                <Image
                  src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=70&w=1920"
                  alt="Alizé Residence Đà Nẵng — Căn hộ biển Mỹ Khê ban đêm"
                  fill
                  sizes="100vw"
                  className="object-cover object-center"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2D40]/80 via-transparent to-black/50 md:from-[#0D2D40]/60 md:to-black/40" />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* 2. Intro Loading Overlay: True SVG Arch Mask Reveal (Zero heavy 100vmax box-shadow, clean phase handoff) */}
      <AnimatePresence>
        {isOverlayMounted && (
          <motion.div
            key="intro-overlay"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-[70] hidden overflow-hidden md:block"
          >
            {/* Full-Viewport SVG Arch Portal Cutout Mask */}
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <mask id="alize-arch-portal-mask">
                  <rect x="-720" y="-450" width="2880" height="1800" fill="white" />
                  <motion.g
                    style={{ transformOrigin: '720px 900px' }}
                    initial={{ y: 560, scale: 1 }}
                    animate={{ y: [560, 0, 0, 0], scale: [1, 1, 1, 6.4] }}
                    transition={{
                      duration: 3.55,
                      times: [0, 0.36, 0.56, 1],
                      ease: [[0.22, 1, 0.36, 1], 'linear', [0.65, 0, 0.2, 1]],
                      delay: 0.05,
                    }}
                  >
                    <path
                      d="M 540 900 L 540 580 A 180 180 0 0 1 900 580 L 900 900 Z"
                      fill="black"
                    />
                  </motion.g>
                </mask>
              </defs>

              {/* Solid Deep Coastal Navy Backdrop with Clean Arch Cutout */}
              <rect
                x="-720"
                y="-450"
                width="2880"
                height="1800"
                fill="#0D2D40"
                mask="url(#alize-arch-portal-mask)"
              />

              {/* Architectural Concentric Arch Strokes (Fade cleanly as portal expands) */}
              <motion.g
                style={{ transformOrigin: '720px 900px' }}
                initial={{ y: 560, scale: 1, opacity: 0.9 }}
                animate={{
                  y: [560, 0, 0, 0],
                  scale: [1, 1, 1, 6.4],
                  opacity: [0.9, 0.9, 0.9, 0],
                }}
                transition={{
                  duration: 3.55,
                  times: [0, 0.36, 0.56, 0.84],
                  ease: [[0.22, 1, 0.36, 1], 'linear', [0.65, 0, 0.2, 1]],
                  delay: 0.05,
                }}
              >
                <path
                  d="M 540 900 L 540 580 A 180 180 0 0 1 900 580 L 900 900"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.52)"
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M 526 900 L 526 580 A 194 194 0 0 1 914 580 L 914 900"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.34)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M 508 900 L 508 580 A 212 212 0 0 1 932 580 L 932 900"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </motion.g>
            </svg>

            {/* Static Decorative Outer Frame (Chamfered Corners) */}
            <motion.div
              className="pointer-events-none absolute inset-4 z-20 md:inset-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 2.9,
                times: [0, 0.18, 0.62, 1],
                ease: ['easeOut', 'linear', [0.32, 0.05, 0.15, 1]],
                delay: 0.05,
              }}
            >
              <div className="absolute top-0 right-[24px] left-[24px] h-[1px] bg-white/15" />
              <div className="absolute right-[24px] bottom-0 left-[24px] h-[1px] bg-white/15" />
              <div className="absolute top-[24px] bottom-[24px] left-0 w-[1px] bg-white/15" />
              <div className="absolute top-[24px] right-0 bottom-[24px] w-[1px] bg-white/15" />

              <svg width="24" height="24" className="absolute top-0 left-0" overflow="visible">
                <line
                  x1="0"
                  y1="24"
                  x2="24"
                  y2="0"
                  stroke="rgba(255, 255, 255, 0.15)"
                  strokeWidth="1"
                />
              </svg>
              <svg width="24" height="24" className="absolute top-0 right-0" overflow="visible">
                <line
                  x1="0"
                  y1="0"
                  x2="24"
                  y2="24"
                  stroke="rgba(255, 255, 255, 0.15)"
                  strokeWidth="1"
                />
              </svg>
              <svg width="24" height="24" className="absolute right-0 bottom-0" overflow="visible">
                <line
                  x1="0"
                  y1="24"
                  x2="24"
                  y2="0"
                  stroke="rgba(255, 255, 255, 0.15)"
                  strokeWidth="1"
                />
              </svg>
              <svg width="24" height="24" className="absolute bottom-0 left-0" overflow="visible">
                <line
                  x1="0"
                  y1="0"
                  x2="24"
                  y2="24"
                  stroke="rgba(255, 255, 255, 0.15)"
                  strokeWidth="1"
                />
              </svg>
            </motion.div>

            {/* Phase 1-2 Opening Logos + Delicate Vertical Progress Hairline (Fade out cleanly BEFORE arch expands) */}
            <motion.div
              className="pointer-events-none absolute inset-x-0 top-[9vh] z-30 flex flex-col items-center px-6 sm:px-10 md:top-[10vh] md:px-16 lg:top-[11vh] lg:px-24"
              initial={{ opacity: 0.01, y: 12 }}
              animate={{
                opacity: [0.01, 1, 1, 0],
                y: [12, 0, 0, -14],
              }}
              transition={{
                duration: 2.05,
                times: [0, 0.24, 0.68, 1],
                ease: ['easeOut', 'linear', [0.32, 0.05, 0.15, 1]],
                delay: 0.05,
              }}
            >
              <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
                {/* Left: ATG Group Logo */}
                <div className="flex w-1/3 items-center justify-start">
                  <Image
                    src="/atg-logo.svg"
                    alt="ATG Group"
                    width={260}
                    height={170}
                    unoptimized
                    style={{ width: 'auto' }}
                    className="h-10 max-h-10 w-auto max-w-[150px] object-contain drop-shadow-md sm:h-12 sm:max-h-12 sm:max-w-[180px] md:h-13 md:max-h-13 md:max-w-[210px] lg:h-14 lg:max-h-14 lg:max-w-[240px]"
                  />
                </div>

                {/* Center: Alizé Project Logo */}
                <div className="flex w-1/3 items-center justify-center">
                  <Image
                    src="/logo-alize.png"
                    alt="Alizé Hotel & Residences Da Nang"
                    width={280}
                    height={345}
                    priority
                    fetchPriority="high"
                    loading="eager"
                    style={{ width: 'auto' }}
                    className="h-20 max-h-20 w-auto max-w-[130px] object-contain brightness-0 drop-shadow-[0_6px_20px_rgba(255,255,255,0.3)] invert sm:h-24 sm:max-h-24 sm:max-w-[150px] md:h-28 md:max-h-28 md:max-w-[185px] lg:h-32 lg:max-h-32 lg:max-w-[210px]"
                  />
                </div>

                {/* Right: DXMD Logo */}
                <div className="flex w-1/3 items-center justify-end">
                  <Image
                    src="/dxmd-logo.svg"
                    alt="DXMD Vietnam"
                    width={260}
                    height={115}
                    unoptimized
                    style={{ width: 'auto' }}
                    className="h-10 max-h-10 w-auto max-w-[170px] object-contain drop-shadow-md sm:h-12 sm:max-h-12 sm:max-w-[200px] md:h-13 md:max-h-13 md:max-w-[230px] lg:h-14 lg:max-h-14 lg:max-w-[260px]"
                  />
                </div>
              </div>

              {/* Delicate Vertical Preloader Progress Hairline */}
              <div className="mt-6 h-12 w-[1px] overflow-hidden bg-white/15">
                <motion.div
                  className="h-full w-full origin-top bg-[#E8C59B]"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 1.3, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
