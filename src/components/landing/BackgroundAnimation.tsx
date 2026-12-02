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
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDev = Env.NODE_ENV === 'development';
      const seen = !isDev && sessionStorage.getItem('alize_intro_seen') === 'true';
      if (window.innerWidth < 768 || seen) {
        setIsIntroComplete(true);
      }
    }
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

  const heroThresholdRef = useRef(2200);

  useEffect(() => {
    const updateThreshold = () => {
      const isMobile = window.innerWidth < 768;
      heroThresholdRef.current = isMobile ? window.innerHeight * 1.8 : window.innerHeight * 2.3;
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
  const y = useTransform(scrollY, [0, 1000], ['0%', '-15%']);
  const scaleOnScroll = useTransform(scrollY, [0, 1000], [1, 1.4]);
  const backgroundOpacity = useTransform(scrollY, [1400, 2200], [1, 0]);
  // Release fixed full-viewport GPU compositor layer once completely faded out
  const backgroundVisibility = useTransform(scrollY, (v) => (v > 2300 ? 'hidden' : 'visible'));

  return (
    <>
      {/* 1. Persistent Background Image/Video (Stays behind all sections at z-0) */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 h-[100dvh] w-full max-w-full overflow-hidden bg-[#0D2D40] md:h-[120vh]"
        style={{
          y,
          opacity: backgroundOpacity,
          visibility: backgroundVisibility,
          willChange: 'transform, opacity',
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
              {/* Image fallback is ALWAYS rendered behind video so hero is never blank/black */}
              <Image
                src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=70&w=1920"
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

      {/* 2. Intro Loading Overlay: Elevated to z-[70] so nothing can overlap it during load */}
      <AnimatePresence>
        {!isIntroComplete && (
          <motion.div
            key="intro-overlay"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-[70] hidden overflow-hidden md:block"
          >
            {/* Static Decorative Outer Frame (Chamfered Corners) - Only during load */}
            <motion.div
              className="pointer-events-none absolute inset-4 z-20 md:inset-8"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 4,
                times: [0, 0.22, 0.42, 0.88],
                ease: ['easeOut', 'linear', [0.32, 0.05, 0.15, 1]],
                delay: 0.08,
              }}
            >
              {/* Top edge */}
              <div className="absolute top-0 right-[24px] left-[24px] h-[1px] bg-white/15" />
              {/* Bottom edge */}
              <div className="absolute right-[24px] bottom-0 left-[24px] h-[1px] bg-white/15" />
              {/* Left edge */}
              <div className="absolute top-[24px] bottom-[24px] left-0 w-[1px] bg-white/15" />
              {/* Right edge */}
              <div className="absolute top-[24px] right-0 bottom-[24px] w-[1px] bg-white/15" />

              {/* Top Left Chamfer */}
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
              {/* Top Right Chamfer */}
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
              {/* Bottom Right Chamfer */}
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
              {/* Bottom Left Chamfer */}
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

            {/* Opening Intro Logos (ATG on left, Alizé project in center, DXMD on right) */}
            <motion.div
              className="pointer-events-none absolute inset-x-0 top-[10vh] z-30 px-6 sm:top-[12vh] sm:px-10 md:top-[13vh] md:px-16 lg:top-[15vh] lg:px-24"
              initial={{ opacity: 0.01, y: 14 }}
              animate={{
                opacity: [0.01, 1, 1, 0],
                y: [14, 0, 0, -14],
              }}
              transition={{
                duration: 4,
                times: [0, 0.22, 0.42, 0.88],
                ease: ['easeOut', 'linear', [0.32, 0.05, 0.15, 1]],
                delay: 0.08,
              }}
            >
              <div className="mx-auto flex w-full max-w-7xl items-start justify-between">
                {/* Left: ATG Group Logo */}
                <div className="flex w-1/3 translate-y-10 items-center justify-start sm:translate-y-12 md:translate-y-16 lg:translate-y-20 xl:translate-y-24">
                  <Image
                    src="/atg-logo.svg"
                    alt="ATG Group"
                    width={260}
                    height={170}
                    unoptimized
                    style={{ width: 'auto' }}
                    className="h-10 max-h-10 w-auto max-w-[150px] object-contain drop-shadow-md sm:h-12 sm:max-h-12 sm:max-w-[180px] md:h-13 md:max-h-13 md:max-w-[210px] lg:h-15 lg:max-h-15 lg:max-w-[250px] xl:h-16 xl:max-h-16 xl:max-w-[280px]"
                  />
                </div>

                {/* Center: Alizé Project Logo (Hero LCP Element) */}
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
                    className="h-20 max-h-20 w-auto max-w-[130px] object-contain brightness-0 drop-shadow-[0_6px_20px_rgba(255,255,255,0.3)] invert sm:h-24 sm:max-h-24 sm:max-w-[150px] md:h-28 md:max-h-28 md:max-w-[190px] lg:h-36 lg:max-h-36 lg:max-w-[230px] xl:h-40 xl:max-h-40 xl:max-w-[260px]"
                  />
                </div>

                {/* Right: DXMD Logo */}
                <div className="flex w-1/3 translate-y-10 items-center justify-end sm:translate-y-12 md:translate-y-16 lg:translate-y-20 xl:translate-y-24">
                  <Image
                    src="/dxmd-logo.svg"
                    alt="DXMD Vietnam"
                    width={260}
                    height={115}
                    unoptimized
                    style={{ width: 'auto' }}
                    className="h-10 max-h-10 w-auto max-w-[170px] object-contain drop-shadow-md sm:h-12 sm:max-h-12 sm:max-w-[200px] md:h-13 md:max-h-13 md:max-w-[230px] lg:h-15 lg:max-h-15 lg:max-w-[270px] xl:h-16 xl:max-h-16 xl:max-w-[300px]"
                  />
                </div>
              </div>
            </motion.div>

            {/* GPU Hardware-Accelerated Arch Portal */}
            <div className="pointer-events-none absolute inset-0 flex items-end justify-center">
              <div className="origin-bottom scale-[0.65] sm:scale-[0.8] md:scale-100">
                <motion.div
                  className="relative overflow-visible"
                  style={{
                    width: 350,
                    height: 525,
                    borderTopLeftRadius: 175,
                    borderTopRightRadius: 175,
                    boxShadow: '0 0 0 100vmax #0D2D40',
                    willChange: 'transform, opacity',
                    transformOrigin: '50% 100%',
                  }}
                  initial={{ y: 560, scale: 1, opacity: 1 }}
                  animate={{
                    y: [560, 0, 0, 0],
                    scale: [1, 1, 1, 9],
                    opacity: [1, 1, 1, 0],
                  }}
                  transition={{
                    duration: 4,
                    times: [0, 0.26, 0.4, 1],
                    ease: [[0.22, 1, 0.36, 1], 'linear', [0.32, 0.05, 0.15, 1]],
                    delay: 0.05,
                  }}
                  onAnimationComplete={() => {
                    setIsIntroComplete(true);
                    if (typeof window !== 'undefined') {
                      sessionStorage.setItem('alize_intro_seen', 'true');
                    }
                  }}
                >
                  {/* 5 Concentric Architectural Stroke Rings with gentle fade-out before full expansion */}
                  <motion.div
                    animate={{ opacity: [1, 1, 0, 0] }}
                    transition={{
                      duration: 4,
                      times: [0, 0.4, 0.72, 1],
                      ease: ['linear', 'easeInOut', 'linear'],
                      delay: 0.05,
                    }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <div className="pointer-events-none absolute -inset-[12px] bottom-0 rounded-t-[187px] border border-b-0 border-white/45" />
                    <div className="pointer-events-none absolute -inset-[28px] bottom-0 rounded-t-[203px] border border-b-0 border-white/35" />
                    <div className="pointer-events-none absolute -inset-[48px] bottom-0 rounded-t-[223px] border border-b-0 border-white/25" />
                    <div className="pointer-events-none absolute -inset-[72px] bottom-0 rounded-t-[247px] border border-b-0 border-white/15" />
                    <div className="pointer-events-none absolute -inset-[100px] bottom-0 rounded-t-[275px] border border-b-0 border-white/10" />
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
