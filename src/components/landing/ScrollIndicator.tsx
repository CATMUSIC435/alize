'use client';

import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useUIStore } from '@/store/useUIStore';
import { inter } from '@/utils/Fonts';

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

function scrollToTarget(target: number) {
  if (typeof window === 'undefined') {
    return;
  }
  if ('__lenis' in window && isLenisScrollable(window.__lenis)) {
    window.__lenis.scrollTo(target, { duration: 1.1 });
  } else {
    window.scrollTo({ top: target, behavior: 'smooth' });
  }
}

export function ScrollIndicator() {
  const t = useTranslations('Index');
  const locale = useLocale();
  const isCjk = locale === 'zh';
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const headerTheme = useUIStore((state) => state.headerTheme);
  const [isAtBottom, setIsAtBottom] = useState(false);

  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nearEnd = latest >= 0.92;
    if (nearEnd !== isAtBottom) {
      setIsAtBottom(nearEnd);
    }
  });

  // Dynamic number representing scroll percentage (01 to 99)
  const scrollNumber = useTransform(scrollYProgress, (v) => {
    const progress = Math.max(1, Math.min(99, Math.floor(v * 100)));
    return progress.toString().padStart(2, '0');
  });

  const percentage = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const topHeight = useMotionTemplate`calc(${percentage}% - ${percentage} * 0.48px)`;

  const isDarkInk = headerTheme === 'dark';
  const fillClass = isDarkInk ? 'bg-[#0D2D40]' : 'bg-white';
  const trackClass = isDarkInk ? 'bg-[#0D2D40]/20' : 'bg-white/30';
  const textClass = isDarkInk ? 'text-[#0D2D40]' : 'text-white drop-shadow-md';

  const handleClick = () => {
    if (isAtBottom) {
      scrollToTarget(0);
    } else {
      scrollToTarget(window.innerHeight * 0.95);
    }
  };

  return (
    <motion.div
      className={`pointer-events-none fixed bottom-8 left-4 z-50 hidden flex-col items-center transition-colors duration-500 md:bottom-12 md:left-10 md:flex ${inter.className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isIntroComplete ? 1 : 0 }}
      transition={{ duration: 0.8, delay: isIntroComplete ? 0.35 : 0, ease: 'easeOut' }}
    >
      <div className="mb-4 flex h-[200px] w-8 flex-col items-center md:h-[300px]">
        <motion.div
          className={`w-[1px] shrink-0 transition-colors duration-500 ${fillClass}`}
          style={{ height: topHeight }}
        />
        <motion.span
          className={`my-4 flex h-[16px] shrink-0 items-center justify-center text-[10px] leading-none font-bold transition-colors duration-500 md:text-xs ${textClass}`}
        >
          {scrollNumber}
        </motion.span>
        <div className={`w-[1px] grow transition-colors duration-500 ${trackClass}`} />
      </div>

      {/* Clickable Scroll / Back-to-Top Trigger */}
      <button
        type="button"
        onClick={handleClick}
        aria-label={t('scroll')}
        className="pointer-events-auto flex cursor-pointer flex-col items-center transition-opacity hover:opacity-75 focus:outline-none active:scale-95"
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
          animate={isIntroComplete ? { y: [0, 12, 0], opacity: [0.35, 1, 0.35] } : undefined}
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
