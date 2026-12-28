'use client';

import { motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion, useWebGLTransition } from '@/hooks';
import { inter } from '@/utils/Fonts';

type WebGLSliderProps = {
  images: string[];
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  hideControls?: boolean;
  absoluteFill?: boolean;
  fullHeight?: boolean;
  alignRight?: boolean;
  controlsLeft?: boolean;
  noRounded?: boolean;
  autoplay?: boolean;
  className?: string;
};

function getSliderClasses(props: WebGLSliderProps) {
  const extraClass = props.className ?? '';
  let containerClasses = `relative mx-auto mb-20 aspect-[4/3] w-full max-w-[1000px] md:mb-28 md:aspect-[16/9] ${extraClass}`;
  if (props.absoluteFill) {
    containerClasses = `absolute inset-0 h-full w-full ${extraClass}`;
  } else if (props.fullHeight && props.alignRight) {
    containerClasses = `relative ml-auto w-[95%] md:w-[85%] h-[80vh] md:h-[90vh] ${extraClass}`;
  }

  const viewportClasses = `relative h-full w-full overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.08)] ${
    props.noRounded ? 'rounded-none' : 'rounded-xl'
  }`;

  const controlsClasses = props.controlsLeft
    ? 'pointer-events-auto absolute -bottom-16 left-0 z-30 flex items-center gap-4 md:-bottom-20 md:gap-8'
    : 'pointer-events-auto absolute -bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-8 md:-bottom-20 md:gap-12';

  return { containerClasses, viewportClasses, controlsClasses };
}

/**
 * High-performance WebGL Slider with liquid wave ripple transition and zero-CLS fallback.
 * Uses useWebGLTransition hook for Three.js lifecycle, offscreen pausing, and context loss handling.
 * @param props - WebGL slider configuration properties.
 * @returns WebGL slider element.
 */
export function WebGLSlider(props: WebGLSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isControlled = props.activeIndex !== undefined;
  const [internalIndex, setInternalIndex] = useState(props.activeIndex ?? 0);
  const displayedIndexRef = useRef(props.activeIndex ?? 0);
  const currentIndex = isControlled ? (props.activeIndex ?? 0) : internalIndex;

  const prefersReducedMotion = usePrefersReducedMotion();
  // Observe container with 200px margin without freezeOnceVisible to pause RAF when offscreen
  const isInView = useInView(containerRef, { margin: '200px' });

  const { onIndexChange } = props;

  const handleTransitionComplete = useCallback(
    (newIndex: number) => {
      displayedIndexRef.current = newIndex;
      if (!isControlled) {
        setInternalIndex(newIndex);
      }
      onIndexChange?.(newIndex);
    },
    [isControlled, onIndexChange],
  );

  const {
    isReady,
    isContextLost,
    goToIndex: triggerWebGLTransition,
  } = useWebGLTransition({
    canvasRef,
    containerRef,
    images: props.images,
    currentIndex: displayedIndexRef.current,
    isInView: isInView && !prefersReducedMotion,
    onTransitionComplete: handleTransitionComplete,
  });

  const goToIndex = useCallback(
    (newIndex: number) => {
      if (
        newIndex === displayedIndexRef.current ||
        newIndex < 0 ||
        newIndex >= props.images.length
      ) {
        return;
      }

      displayedIndexRef.current = newIndex;

      if (prefersReducedMotion || isContextLost || !isReady) {
        // Fallback for reduced-motion or pending WebGL initialization
        handleTransitionComplete(newIndex);
      } else {
        triggerWebGLTransition(newIndex);
      }
    },
    [
      props.images.length,
      prefersReducedMotion,
      isContextLost,
      isReady,
      handleTransitionComplete,
      triggerWebGLTransition,
    ],
  );

  const goToNext = useCallback(() => {
    const nextIndex = (displayedIndexRef.current + 1) % props.images.length;
    goToIndex(nextIndex);
  }, [props.images.length, goToIndex]);

  const goToPrev = useCallback(() => {
    const prevIndex =
      displayedIndexRef.current === 0 ? props.images.length - 1 : displayedIndexRef.current - 1;
    goToIndex(prevIndex);
  }, [props.images.length, goToIndex]);

  useEffect(() => {
    if (
      isControlled &&
      props.activeIndex !== undefined &&
      props.activeIndex !== displayedIndexRef.current
    ) {
      goToIndex(props.activeIndex);
    }
  }, [props.activeIndex, isControlled, goToIndex]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;
    if (props.autoplay && isInView) {
      intervalId = setInterval(() => {
        goToNext();
      }, 4000);
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [props.autoplay, isInView, goToNext]);

  const tAlt = useTranslations('MediaAlt');
  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const { containerClasses, viewportClasses, controlsClasses } = getSliderClasses(props);
  const fallbackImageSrc = props.images[currentIndex] ?? props.images[0] ?? '';
  const showCanvas = isReady && !isContextLost && !prefersReducedMotion;

  return (
    <div className={containerClasses}>
      {/* Viewport with progressive enhancement: Static Image Layer + WebGL Canvas Overlay */}
      <div className={viewportClasses} ref={containerRef}>
        {/* Zero-CLS Base Image: Shows immediately on SSR and while Three.js initializes */}
        {fallbackImageSrc && (
          <Image
            src={fallbackImageSrc}
            alt={tAlt('gallery_slide')}
            fill
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="object-cover transition-opacity duration-700"
            priority={false}
          />
        )}

        {/* WebGL Canvas: Fades in smoothly once textures are compiled */}
        <canvas
          ref={canvasRef}
          aria-label={tAlt('interactive_view')}
          className={`absolute inset-0 z-10 block h-full w-full transition-opacity duration-700 ${
            showCanvas ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />
      </div>

      {/* Navigation Controls */}
      {!props.hideControls && (
        <div className={controlsClasses}>
          <button
            type="button"
            onClick={goToPrev}
            className="group relative flex h-12 w-12 cursor-pointer items-center justify-center text-[#0D2D40]/75 transition-colors duration-300 hover:text-[#0D2D40]"
            aria-label="Previous image"
          >
            <svg
              width="28"
              height="10"
              viewBox="0 0 28 10"
              fill="none"
              className="transition-transform duration-500 ease-out group-hover:-translate-x-2"
            >
              <path
                d="M5 1L1 5L5 9"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M1 5H27"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="flex items-center gap-6">
            <span
              className={`text-[11px] font-medium text-[#0D2D40] md:text-xs ${inter.className} tracking-widest`}
            >
              {formattedIndex}
            </span>
            <div className="relative h-[1px] w-16 overflow-hidden bg-[#0D2D40]/20 md:w-24">
              <motion.div
                className="absolute top-0 bottom-0 left-0 w-full origin-left bg-[#0D2D40]"
                style={{ willChange: 'transform' }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: (currentIndex + 1) / Math.max(props.images.length, 1) }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <span
              className={`text-[11px] font-medium text-[#0D2D40]/70 md:text-xs ${inter.className} tracking-widest`}
            >
              {String(props.images.length).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={goToNext}
            className="group relative flex h-12 w-12 cursor-pointer items-center justify-center text-[#0D2D40]/75 transition-colors duration-300 hover:text-[#0D2D40]"
            aria-label="Next image"
          >
            <svg
              width="28"
              height="10"
              viewBox="0 0 28 10"
              fill="none"
              className="transition-transform duration-500 ease-out group-hover:translate-x-2"
            >
              <path
                d="M23 1L27 5L23 9"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M27 5H1"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
