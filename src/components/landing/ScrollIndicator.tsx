'use client';

import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useUIStore } from '@/store/useUIStore';
import { inter } from '@/utils/Fonts';
import { calculateKeyboardScrollTarget, calculateScrollTargetFromPointer } from '@/utils/ScrollNav';

type LenisScrollable = {
  scrollTo: (
    target: number,
    opts?: { duration?: number; immediate?: boolean; force?: boolean },
  ) => void;
};

function isLenisScrollable(value: unknown): value is LenisScrollable {
  return (
    typeof value === 'object' &&
    value !== null &&
    'scrollTo' in value &&
    typeof value.scrollTo === 'function'
  );
}

function getMaxScrollDistance(): number {
  if (typeof window === 'undefined') {
    return 0;
  }
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function scrollPageTo(target: number, mode: 'immediate' | 'smooth') {
  if (typeof window === 'undefined') {
    return;
  }
  const clamped = Math.max(0, Math.min(getMaxScrollDistance(), target));

  if ('__lenis' in window && isLenisScrollable(window.__lenis)) {
    if (mode === 'immediate') {
      window.__lenis.scrollTo(clamped, { immediate: true, force: true });
    } else {
      window.__lenis.scrollTo(clamped, { duration: 0.75 });
    }
    return;
  }

  window.scrollTo({
    top: clamped,
    behavior: mode === 'immediate' ? 'instant' : 'smooth',
  });
}

export function ScrollIndicator() {
  const t = useTranslations('Index');
  const locale = useLocale();
  const isCjk = locale === 'zh';
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const isMenuOpen = useUIStore((state) => state.isMenuOpen);
  const scrollIndicatorTheme = useUIStore((state) => state.scrollIndicatorTheme);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const lastPercentRef = useRef(1);

  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nearEnd = latest >= 0.92;
    if (nearEnd !== isAtBottom) {
      setIsAtBottom(nearEnd);
    }
    const nextPercent = Math.max(1, Math.min(99, Math.round(latest * 99)));
    if (nextPercent !== lastPercentRef.current) {
      lastPercentRef.current = nextPercent;
      trackRef.current?.setAttribute('aria-valuenow', String(nextPercent));
    }
  });

  // Dynamic number representing scroll percentage (01 to 99)
  const scrollNumber = useTransform(scrollYProgress, (v) => {
    const progress = Math.max(1, Math.min(99, Math.round(v * 99)));
    return progress.toString().padStart(2, '0');
  });

  const percentage = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const topHeight = useMotionTemplate`calc(${percentage}% - ${percentage} * 0.48px)`;

  const isVisible = isIntroComplete && !isMenuOpen;
  const isDarkInk = scrollIndicatorTheme === 'dark';
  const fillClass = isDarkInk ? 'bg-[#0D2D40]' : 'bg-white';
  const trackClass = isDarkInk ? 'bg-[#0D2D40]/20' : 'bg-white/30';
  const textClass = isDarkInk ? 'text-[#0D2D40]' : 'text-white drop-shadow-md';
  const activeBadgeClass = isDarkInk
    ? 'border-[#0D2D40]/35 bg-[#F0EBE1]/90'
    : 'border-white/45 bg-[#0D2D40]/55 backdrop-blur-sm';

  const scrubToClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) {
      return;
    }
    const rect = track.getBoundingClientRect();
    const thumbHalfHeight = 24;
    const targetY = calculateScrollTargetFromPointer({
      clientY,
      trackTop: rect.top + thumbHalfHeight,
      trackHeight: Math.max(1, rect.height - thumbHalfHeight * 2),
      maxScroll: getMaxScrollDistance(),
    });
    scrollPageTo(targetY, 'immediate');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isVisible) {
      return;
    }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    setIsDragging(true);
    scrubToClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) {
      return;
    }
    scrubToClientY(e.clientY);
  };

  const endDrag = () => {
    if (!isDraggingRef.current) {
      return;
    }
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isVisible) {
      return;
    }
    const target = calculateKeyboardScrollTarget({
      key: e.key,
      currentScrollY: window.scrollY,
      maxScroll: getMaxScrollDistance(),
    });
    if (target !== null) {
      e.preventDefault();
      scrollPageTo(target, 'smooth');
    }
  };

  const handleClick = () => {
    if (!isVisible) {
      return;
    }
    if (isAtBottom) {
      scrollPageTo(0, 'smooth');
    } else {
      scrollPageTo(window.scrollY + window.innerHeight * 0.9, 'smooth');
    }
  };

  return (
    <motion.div
      className={`pointer-events-none fixed bottom-8 left-4 z-50 hidden flex-col items-center transition-colors duration-500 md:bottom-12 md:left-10 md:flex ${inter.className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.5, delay: isVisible ? 0.15 : 0, ease: 'easeOut' }}
    >
      {/* Interactive Draggable & Clickable Vertical Scroll Scrubber */}
      <div
        ref={trackRef}
        role="scrollbar"
        aria-controls="alize-scroll-root"
        tabIndex={isVisible ? 0 : -1}
        aria-label={t('scroll')}
        aria-orientation="vertical"
        aria-valuemin={1}
        aria-valuemax={99}
        aria-valuenow={1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={handleKeyDown}
        className={`group/rail mb-4 flex h-[200px] w-10 touch-none flex-col items-center rounded-full select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#356963] md:h-[300px] ${
          isVisible ? 'pointer-events-auto' : 'pointer-events-none'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <motion.div
          className={`shrink-0 transition-[width,background-color] duration-300 ${
            isDragging ? 'w-[2px]' : 'w-[1px] group-hover/rail:w-[2px]'
          } ${fillClass}`}
          style={{ height: topHeight }}
        />
        <motion.span
          className={`my-2.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] leading-none font-bold tabular-nums transition-all duration-300 md:text-[11px] ${textClass} ${
            isDragging
              ? `scale-110 shadow-md ${activeBadgeClass}`
              : 'border-transparent bg-transparent group-hover/rail:scale-105 group-hover/rail:border-current/30'
          }`}
        >
          {scrollNumber}
        </motion.span>
        <div
          className={`grow transition-[width,background-color] duration-300 ${
            isDragging ? 'w-[2px]' : 'w-[1px] group-hover/rail:w-[2px]'
          } ${trackClass}`}
        />
      </div>

      {/* Clickable Scroll / Back-to-Top Trigger */}
      <button
        type="button"
        onClick={handleClick}
        aria-label={t('scroll')}
        className={`flex cursor-pointer flex-col items-center rounded-md p-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] active:scale-95 ${
          isVisible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="mb-3 flex min-h-[56px] items-center justify-center">
          <span
            style={
              isCjk
                ? { writingMode: 'vertical-rl', textOrientation: 'upright' }
                : { writingMode: 'vertical-rl', textOrientation: 'mixed' }
            }
            className={`text-[9px] font-semibold whitespace-nowrap transition-colors duration-500 md:text-[10px] ${
              isCjk ? 'tracking-[0.35em]' : 'tracking-[0.28em] uppercase'
            } ${textClass}`}
          >
            {t('scroll')}
          </span>
        </div>

        <motion.svg
          width="10"
          height="40"
          viewBox="0 0 10 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`transition-transform duration-500 ${isDarkInk ? 'text-[#0D2D40]' : 'text-white drop-shadow-md'} ${isAtBottom ? 'rotate-180' : ''}`}
          animate={isVisible ? { y: [0, 12, 0], opacity: [0.35, 1, 0.35] } : undefined}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
        >
          <path
            d="M5 0L5 38M5 38L1 34M5 38L9 34"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </button>
    </motion.div>
  );
}
