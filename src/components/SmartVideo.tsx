'use client';

import { useInView } from 'framer-motion';
import { useEffect, useRef, useSyncExternalStore } from 'react';

const MEDIA_QUERY = '(min-width: 768px)';

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(MEDIA_QUERY);
  mediaQuery.addEventListener('change', onStoreChange);
  return () => {
    mediaQuery.removeEventListener('change', onStoreChange);
  };
}

async function safePlay(video: HTMLVideoElement) {
  try {
    await video.play();
    return true;
  } catch {
    return false;
  }
}

function getSnapshot() {
  return window.matchMedia(MEDIA_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * Render an optimized video element that pauses out of view and skips rendering on mobile viewports.
 *
 * @param props - Video element attributes and optional desktopOnly configuration.
 * @returns The video element or null when hidden on mobile.
 */
export function SmartVideo(
  props: React.VideoHTMLAttributes<HTMLVideoElement> & {
    desktopOnly?: boolean;
  },
) {
  const isDesktop = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const videoRef = useRef<HTMLVideoElement>(null);
  // 600px lookahead buffer to begin prefetching/attaching src before the user reaches the section
  const isNearView = useInView(videoRef, { margin: '600px', once: true });
  // 150px buffer: smooth margin before pausing to avoid jarring cutoffs
  const isInView = useInView(videoRef, { margin: '150px' });

  const isEligible = props.desktopOnly === false || isDesktop;
  const shouldLoad = isEligible && isNearView;

  useEffect(() => {
    const video = videoRef.current;
    let removeListeners: (() => void) | undefined;

    if (video && shouldLoad) {
      // Force DOM muted property to ensure browser autoplay policy compliance
      if (props.muted !== false) {
        video.muted = true;
        video.defaultMuted = true;
      }

      const tryPlay = async () => {
        if (props.autoPlay === false) {
          return;
        }
        const played = await safePlay(video);
        if (!played) {
          const handleInteraction = () => {
            if (videoRef.current) {
              videoRef.current.muted = true;
              void safePlay(videoRef.current);
            }
          };
          window.addEventListener('touchstart', handleInteraction, { once: true, passive: true });
          window.addEventListener('click', handleInteraction, { once: true, passive: true });
          window.addEventListener('scroll', handleInteraction, { once: true, passive: true });
          removeListeners = () => {
            window.removeEventListener('touchstart', handleInteraction);
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('scroll', handleInteraction);
          };
        }
      };

      if (isInView && !document.hidden) {
        void tryPlay();
      } else {
        video.pause();
      }
    }

    return () => {
      removeListeners?.();
    };
  }, [shouldLoad, isInView, props.autoPlay, props.muted]);

  // Pause when browser tab is inactive to preserve CPU/GPU
  useEffect(() => {
    const video = videoRef.current;
    let cleanup: (() => void) | undefined;

    if (video && shouldLoad) {
      const handleVisibilityChange = () => {
        if (document.hidden) {
          video.pause();
        } else if (isInView && props.autoPlay !== false) {
          if (props.muted !== false) {
            video.muted = true;
          }
          void safePlay(video);
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      cleanup = () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }

    return cleanup;
  }, [shouldLoad, isInView, props.autoPlay, props.muted]);

  // Default to desktop-only to avoid downloading heavy videos on mobile viewports
  if (props.desktopOnly !== false && !isDesktop) {
    return null;
  }

  return (
    <video
      ref={videoRef}
      src={shouldLoad ? props.src : undefined}
      className={`pointer-events-none ${props.className ?? ''}`}
      autoPlay={props.autoPlay ?? true}
      loop={props.loop ?? true}
      muted={props.muted ?? true}
      playsInline={props.playsInline ?? true}
      preload={shouldLoad ? (props.preload ?? 'metadata') : 'none'}
      controls={false}
      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
      tabIndex={-1}
      style={{
        ...props.style,
      }}
      {...({
        'webkit-playsinline': 'true',
        'x5-playsinline': 'true',
        'x5-video-player-type': 'h5-page',
        'x5-video-player-fullscreen': 'false',
      } as Record<string, string>)}
      disablePictureInPicture
      disableRemotePlayback
      aria-label={props['aria-label']}
      aria-hidden={props['aria-hidden']}
    />
  );
}
