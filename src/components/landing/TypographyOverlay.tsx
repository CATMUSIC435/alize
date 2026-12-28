'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { useUIStore } from '@/store/useUIStore';
import { inter, playfair, playfairItalic } from '@/utils/Fonts';
import { splitRevealTokens } from './RevealText';

/**
 * Renders words with smooth baseline slide-up and fade-in without character jitter.
 * @param props - Text, animation state, optional delay, and className.
 * @returns Animated word container element.
 */
const AnimatedWords = (props: {
  text: string;
  active: boolean;
  delay?: number;
  className?: string;
}) => {
  const tokens = splitRevealTokens(props.text);

  return (
    <motion.span
      className={`inline-flex max-w-full flex-wrap justify-center ${props.className ?? ''}`}
      initial="hidden"
      animate={props.active ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.04,
            delayChildren: props.delay ?? 0,
          },
        },
      }}
    >
      {tokens.map((token, wordIndex) => (
        <span key={wordIndex} className="inline-block overflow-hidden py-0.5">
          <motion.span
            variants={{
              hidden: { opacity: 0, y: '110%' },
              visible: {
                opacity: 1,
                y: '0%',
                transition: {
                  duration: 0.85,
                  ease: [0.16, 1, 0.3, 1],
                },
              },
            }}
            className="inline-block"
          >
            {token.text}
            {token.trailingSpace && '\u00A0'}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export function TypographyOverlay() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const heroMode = useUIStore((state) => state.heroMode);
  const setHeroMode = useUIStore((state) => state.setHeroMode);

  const { scrollY } = useScroll();
  const scrollOpacity = useTransform(scrollY, [0, 220], [1, 0]);
  const controlsPointerEvents = useTransform(scrollOpacity, (v): 'auto' | 'none' =>
    v > 0.1 ? 'auto' : 'none',
  );

  return (
    <motion.div
      style={{ opacity: scrollOpacity }}
      className={`pointer-events-none relative flex h-[100vh] min-h-[100dvh] w-full flex-col items-center justify-center ${playfair.className}`}
    >
      {/* Central Layout Container */}
      <div className="relative mx-auto flex w-full max-w-7xl translate-y-14 flex-col items-center justify-center px-4 min-[400px]:translate-y-18 sm:translate-y-24 md:translate-y-32 lg:translate-y-40">
        {/* Main Title */}
        <h1 className="flex flex-col items-center text-center text-white">
          <span className="text-3xl leading-none font-normal tracking-[0.16em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] min-[400px]:text-4xl sm:text-5xl md:text-6xl md:tracking-[0.2em] lg:text-7xl">
            <AnimatedWords text={t('hero_brand')} active={isIntroComplete} delay={0.05} />
          </span>
          <span className="mt-3 flex max-w-4xl justify-center px-4 text-center text-xs leading-relaxed font-light tracking-[0.06em] text-white/95 uppercase drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] min-[380px]:text-sm sm:mt-4 sm:text-lg sm:tracking-[0.08em] md:text-2xl md:tracking-[0.1em] lg:text-3xl">
            <AnimatedWords text={t('hero_tagline')} active={isIntroComplete} delay={0.18} />
          </span>
        </h1>

        {/* Signature developer credit */}
        <div className="z-10 mt-2.5 flex justify-center sm:mt-3.5 md:mt-4">
          <span
            className={`text-xs font-normal tracking-[0.08em] text-white/90 italic drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-sm md:text-base lg:text-lg ${playfairItalic.className}`}
          >
            <AnimatedWords text={t('hero_developer')} active={isIntroComplete} delay={0.32} />
          </span>
        </div>
      </div>

      {/* Horizontal Text Row (Bottom Center) */}
      <motion.div
        className="pointer-events-none absolute bottom-5 mx-auto flex w-full max-w-[1400px] flex-col items-center gap-2.5 px-4 sm:bottom-6 sm:flex-row sm:justify-between sm:gap-4 sm:px-8 md:bottom-8 md:px-12 lg:bottom-10 lg:px-16"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: isIntroComplete ? 1 : 0, y: isIntroComplete ? 0 : 18 }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex w-full items-center justify-between sm:contents">
          <div className="text-left text-[10px] font-normal tracking-[0.14em] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:w-1/3 sm:text-sm md:text-lg md:tracking-[0.2em] lg:text-xl">
            {t('a_place')}
          </div>

          <div className="text-right text-[10px] font-normal tracking-[0.14em] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:order-3 sm:flex sm:w-1/3 sm:justify-end sm:text-sm md:text-lg md:tracking-[0.2em] lg:text-xl">
            {t('to_return_to')}
          </div>
        </div>

        {/* Day / Night Animated Slider */}
        <motion.div
          style={{ pointerEvents: controlsPointerEvents }}
          className={`flex shrink-0 items-center justify-center gap-2.5 rounded-full border border-white/18 bg-[#0D2D40]/42 px-3.5 py-1.5 backdrop-blur-sm select-none sm:order-2 sm:gap-3 sm:px-4 md:gap-4 md:px-5 md:py-2 ${inter.className}`}
        >
          {/* Day Button */}
          <button
            type="button"
            onClick={() => {
              setHeroMode('day');
            }}
            className={`cursor-pointer text-[9.5px] tracking-[0.12em] whitespace-nowrap uppercase transition-all duration-500 sm:text-xs md:text-sm md:tracking-[0.25em] ${
              heroMode === 'day'
                ? 'font-semibold text-white opacity-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.9)]'
                : 'font-normal text-white/50 opacity-60 hover:text-white/80'
            }`}
          >
            {t('by_day')}
          </button>

          {/* Gliding Track & Indicator */}
          <button
            type="button"
            onClick={() => {
              setHeroMode(heroMode === 'day' ? 'night' : 'day');
            }}
            aria-label="Chuyển đổi Ban ngày / Ban đêm"
            className="group relative flex h-4 w-14 cursor-pointer items-center justify-center sm:w-24 md:w-32 lg:w-36"
            title="Chuyển đổi Ban ngày / Ban đêm"
          >
            {/* Background Track Line */}
            <div className="h-[1px] w-full bg-white/40 transition-colors group-hover:bg-white/70" />

            {/* Glowing Indicator Dot */}
            <motion.div
              className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.95)] md:h-2.5 md:w-2.5"
              initial={false}
              animate={{
                left: heroMode === 'day' ? '0%' : 'calc(100% - 8px)',
              }}
              transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            />
          </button>

          {/* Night Button */}
          <button
            type="button"
            onClick={() => {
              setHeroMode('night');
            }}
            className={`cursor-pointer text-[9.5px] tracking-[0.12em] whitespace-nowrap uppercase transition-all duration-500 sm:text-xs md:text-sm md:tracking-[0.25em] ${
              heroMode === 'night'
                ? 'font-semibold text-white opacity-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.9)]'
                : 'font-normal text-white/50 opacity-60 hover:text-white/80'
            }`}
          >
            {t('by_night')}
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
