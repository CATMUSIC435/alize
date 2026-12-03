'use client';

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { useUIStore } from '@/store/useUIStore';
import { inter, playfair } from '@/utils/Fonts';

type ProjectSpecItem = {
  label: string;
  value: string;
  colSpan?: number;
};

type WaveLineDef = {
  id: string;
  side: 'left' | 'right';
  primary: string;
  echo: string;
  delay: number;
  duration: number;
};

const WAVE_EASE = [0.22, 1, 0.36, 1] as const;

// Unified full-width coordinate space (1200 x 320):
// - Left text zone: x = 12..420 (left 35%)
// - Center ALIZÉ crest: x = 524..676 (center 30%, midpoint = 600)
// - Right text zone: x = 780..1188 (right 35%)
// - 4 equal rows (80px each): wave baselines sit at y = 68, 148, 228, 306.
const WAVE_LINES: WaveLineDef[] = [
  {
    id: 'l-0',
    side: 'left',
    primary: 'M 524 156 C 474 152, 466 74, 420 68 C 336 55, 246 79, 154 68 C 96 61, 48 72, 12 68',
    echo: 'M 524 160 C 472 158, 462 82, 418 72 C 336 60, 246 83, 154 72 C 96 65, 48 75, 22 71',
    delay: 0.16,
    duration: 0.82,
  },
  {
    id: 'l-1',
    side: 'left',
    primary:
      'M 522 159 C 478 158, 458 149, 420 148 C 336 143, 246 156, 154 148 C 96 143, 48 151, 12 148',
    echo: 'M 522 163 C 476 162, 456 154, 418 152 C 336 148, 246 160, 154 152 C 96 147, 48 154, 22 151',
    delay: 0.08,
    duration: 0.74,
  },
  {
    id: 'l-2',
    side: 'left',
    primary:
      'M 522 161 C 478 163, 458 220, 420 228 C 336 236, 246 218, 154 228 C 96 234, 48 224, 12 228',
    echo: 'M 522 165 C 476 168, 456 225, 418 232 C 336 240, 246 223, 154 232 C 96 237, 48 228, 22 231',
    delay: 0.1,
    duration: 0.74,
  },
  {
    id: 'l-3',
    side: 'left',
    primary:
      'M 524 164 C 474 168, 466 294, 420 306 C 336 316, 246 294, 154 306 C 96 312, 48 302, 12 306',
    echo: 'M 524 168 C 472 173, 462 298, 418 310 C 336 319, 246 298, 154 310 C 96 315, 48 306, 22 309',
    delay: 0.18,
    duration: 0.82,
  },
  {
    id: 'r-0',
    side: 'right',
    primary:
      'M 676 156 C 726 152, 734 74, 780 68 C 864 55, 954 79, 1046 68 C 1104 61, 1152 72, 1188 68',
    echo: 'M 676 160 C 728 158, 738 82, 782 72 C 864 60, 954 83, 1046 72 C 1104 65, 1152 75, 1178 71',
    delay: 0.16,
    duration: 0.82,
  },
  {
    id: 'r-1',
    side: 'right',
    primary:
      'M 678 159 C 722 158, 742 149, 780 148 C 864 143, 954 156, 1046 148 C 1104 143, 1152 151, 1188 148',
    echo: 'M 678 163 C 724 162, 744 154, 782 152 C 864 148, 954 160, 1046 152 C 1104 147, 1152 154, 1178 151',
    delay: 0.08,
    duration: 0.74,
  },
  {
    id: 'r-2',
    side: 'right',
    primary:
      'M 678 161 C 722 163, 742 220, 780 228 C 864 236, 954 218, 1046 228 C 1104 234, 1152 224, 1188 228',
    echo: 'M 678 165 C 724 168, 744 225, 782 232 C 864 240, 954 223, 1046 232 C 1104 237, 1152 228, 1178 231',
    delay: 0.1,
    duration: 0.74,
  },
  {
    id: 'r-3',
    side: 'right',
    primary:
      'M 676 164 C 726 168, 734 294, 780 306 C 864 316, 954 294, 1046 306 C 1104 312, 1152 302, 1188 306',
    echo: 'M 676 168 C 728 173, 738 298, 782 310 C 864 319, 954 298, 1046 310 C 1104 315, 1152 306, 1178 309',
    delay: 0.18,
    duration: 0.82,
  },
];

const AMBIENT_CURRENTS = [
  'M 120 104 C 280 76, 440 144, 600 154 C 760 164, 920 82, 1080 104',
  'M 120 216 C 280 244, 440 176, 600 166 C 760 156, 920 238, 1080 216',
];

function FullWaveLinesSvg(props: { reducedMotion: boolean }) {
  return (
    <svg
      viewBox="0 0 1200 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="alize-line-left" x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stopColor="#FFF8EE" stopOpacity="0.95" />
          <stop offset="32%" stopColor="#EBC293" stopOpacity="0.95" />
          <stop offset="82%" stopColor="#FBF1E4" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#FBF1E4" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="alize-line-right" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FFF8EE" stopOpacity="0.95" />
          <stop offset="32%" stopColor="#EBC293" stopOpacity="0.95" />
          <stop offset="82%" stopColor="#FBF1E4" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#FBF1E4" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="alize-current-soft" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FAF0E2" stopOpacity="0" />
          <stop offset="28%" stopColor="#E6BA8B" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#FFF9F0" stopOpacity="0.45" />
          <stop offset="72%" stopColor="#E6BA8B" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FAF0E2" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Delicate ambient wind currents flowing across the horizon */}
      {AMBIENT_CURRENTS.map((d, index) => (
        <motion.path
          key={`current-${index}`}
          d={d}
          fill="none"
          stroke="url(#alize-current-soft)"
          strokeWidth="1"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: props.reducedMotion ? 1 : 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          exit={{ pathLength: 0, opacity: 0 }}
          transition={{
            duration: props.reducedMotion ? 0.2 : 1,
            delay: props.reducedMotion ? 0 : 0.24 + index * 0.08,
            ease: WAVE_EASE,
          }}
        />
      ))}

      {/* 8 continuous flowing wave lines unfurling outward to both sides */}
      {WAVE_LINES.map((wave, index) => {
        const gradientUrl =
          wave.side === 'left' ? 'url(#alize-line-left)' : 'url(#alize-line-right)';

        return (
          <g key={wave.id}>
            {/* Subtle secondary parallel wave echo */}
            <motion.path
              d={wave.echo}
              fill="none"
              stroke={gradientUrl}
              strokeWidth="0.9"
              strokeOpacity="0.38"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: props.reducedMotion ? 1 : 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              exit={{ pathLength: 0, opacity: 0 }}
              transition={{
                duration: props.reducedMotion ? 0.18 : wave.duration + 0.12,
                delay: props.reducedMotion ? 0 : wave.delay + 0.06,
                ease: WAVE_EASE,
              }}
            />

            {/* Primary luminous silk-gold wave line carrying the text above it */}
            <motion.path
              d={wave.primary}
              fill="none"
              stroke={gradientUrl}
              strokeWidth="1.65"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: props.reducedMotion ? 1 : 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              exit={{ pathLength: 0, opacity: 0 }}
              transition={{
                duration: props.reducedMotion ? 0.18 : wave.duration,
                delay: props.reducedMotion ? 0 : wave.delay,
                ease: WAVE_EASE,
              }}
            />

            {/* Soft continuous breeze highlight gliding smoothly outward along each wave */}
            {!props.reducedMotion && (
              <motion.path
                d={wave.primary}
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="2.2"
                strokeOpacity="0.78"
                strokeLinecap="round"
                strokeDasharray="34 520"
                vectorEffect="non-scaling-stroke"
                initial={{ opacity: 0, strokeDashoffset: 554 }}
                animate={{
                  opacity: [0, 0.88, 0.88, 0],
                  strokeDashoffset: [554, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 4 + (index % 4) * 0.45,
                  delay: 0.85 + (index % 4) * 0.38,
                  repeat: Infinity,
                  repeatDelay: 1.5,
                  ease: 'linear',
                }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function WaveLineTextItem(props: {
  item: ProjectSpecItem;
  side: 'left' | 'right';
  index: number;
  reducedMotion: boolean;
}) {
  const isLeft = props.side === 'left';
  const isInnerRow = props.index === 1 || props.index === 2;
  const rawDelay = isInnerRow ? 0.28 : 0.38;
  const enterDelay = props.reducedMotion ? 0 : rawDelay;
  const rawInitialX = isLeft ? 22 : -22;
  const initialX = props.reducedMotion ? 0 : rawInitialX;

  return (
    <div
      className={`relative flex flex-col justify-end pb-[20px] lg:pb-[22px] ${
        isLeft ? 'items-end pr-2 pl-4 text-right' : 'items-start pr-4 pl-2 text-left'
      }`}
    >
      {/* Luminous pearl node marking where the curved wave unfolds into the text line */}
      <motion.span
        aria-hidden="true"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{
          duration: props.reducedMotion ? 0.15 : 0.34,
          delay: enterDelay,
          ease: WAVE_EASE,
        }}
        className={`pointer-events-none absolute bottom-[10px] h-2 w-2 rounded-full bg-[#FFF9F0] shadow-[0_0_10px_rgba(246,208,162,0.95)] ring-2 ring-[#E5BA8D]/80 lg:bottom-[11px] ${
          isLeft ? '-right-1' : '-left-1'
        }`}
      />

      <motion.div
        initial={{ opacity: 0, x: initialX, y: props.reducedMotion ? 0 : 6 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, x: initialX * 0.5, y: 4 }}
        transition={{
          duration: props.reducedMotion ? 0.18 : 0.56,
          delay: enterDelay,
          ease: WAVE_EASE,
        }}
        className="max-w-full"
      >
        <dt
          className={`text-[9.5px] leading-tight font-semibold tracking-[0.16em] text-[#F8D6AC] uppercase [text-shadow:0_2px_12px_rgba(5,10,22,0.95),0_1px_3px_rgba(5,10,22,0.95)] lg:text-[10.5px] ${inter.className}`}
        >
          {props.item.label}
        </dt>
        <dd
          className={`mt-0.5 text-[13px] leading-snug font-medium text-[#FFFFFF] [text-shadow:0_2px_14px_rgba(5,10,22,0.98),0_1px_4px_rgba(5,10,22,0.95)] lg:text-[14px] ${inter.className}`}
        >
          {props.item.value}
        </dd>
      </motion.div>
    </div>
  );
}

function CenterTitleCrest(props: { name: string; subtitle: string; reducedMotion: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: props.reducedMotion ? 1 : 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: props.reducedMotion ? 1 : 0.94 }}
      transition={{ duration: props.reducedMotion ? 0.18 : 0.48, ease: WAVE_EASE }}
      className="relative z-10 flex max-w-[215px] flex-col items-center px-3 py-2 text-center lg:max-w-[245px]"
    >
      <h2
        className={`text-3xl font-semibold tracking-[0.26em] text-[#FFFFFF] uppercase [text-shadow:0_4px_24px_rgba(5,10,22,0.98),0_1px_5px_rgba(5,10,22,0.95)] lg:text-[40px] ${playfair.className}`}
      >
        {props.name}
      </h2>

      {/* Sculpted gold wave flourish beneath ALIZÉ */}
      <svg
        width="96"
        height="10"
        viewBox="0 0 96 10"
        fill="none"
        aria-hidden="true"
        className="my-1.5"
      >
        <motion.path
          d="M 2 5 C 18 1, 32 9, 48 5 C 64 1, 78 9, 94 5"
          stroke="#F5D3A8"
          strokeWidth="1.4"
          strokeLinecap="round"
          initial={{ pathLength: props.reducedMotion ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: WAVE_EASE }}
        />
      </svg>

      <p
        className={`text-[9.5px] leading-relaxed font-semibold tracking-[0.18em] text-[#F9DAB4] uppercase [text-shadow:0_2px_14px_rgba(5,10,22,0.98),0_1px_4px_rgba(5,10,22,0.95)] lg:text-[10.5px] ${inter.className}`}
      >
        {props.subtitle}
      </p>
    </motion.div>
  );
}

function MobileWaveOverview(props: {
  name: string;
  subtitle: string;
  specs: ProjectSpecItem[];
  reducedMotion: boolean;
}) {
  let colCursor = 0;
  const mobileItems = props.specs.map((item) => {
    const isFullWidth = item.colSpan === 2;
    const isLeftCell = colCursor % 2 === 0;
    colCursor = isFullWidth ? 0 : colCursor + 1;
    return { item, isFullWidth, isLeftCell };
  });

  return (
    <div className="pointer-events-none absolute inset-x-0 top-[49%] z-20 flex justify-center pr-4 pl-10 md:hidden">
      <motion.div
        initial={{ opacity: 0, y: props.reducedMotion ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: props.reducedMotion ? 0.18 : 0.5, ease: WAVE_EASE }}
        className="relative w-full max-w-[380px] py-2"
      >
        {/* Header flanked by twin flowing wave lines */}
        <div className="flex flex-col items-center pb-2 text-center">
          <div className="flex w-full items-center justify-center gap-2">
            <svg width="58" height="10" viewBox="0 0 58 10" fill="none" aria-hidden="true">
              <motion.path
                d="M 56 5 C 42 1, 28 9, 14 5 C 8 3, 4 5, 2 5"
                stroke="#F5D3A8"
                strokeWidth="1.25"
                strokeLinecap="round"
                initial={{ pathLength: props.reducedMotion ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: WAVE_EASE }}
              />
            </svg>
            <h2
              className={`text-xl font-semibold tracking-[0.22em] text-[#FFFFFF] uppercase [text-shadow:0_2px_14px_rgba(5,10,22,0.98),0_1px_4px_rgba(5,10,22,0.95)] ${playfair.className}`}
            >
              {props.name}
            </h2>
            <svg width="58" height="10" viewBox="0 0 58 10" fill="none" aria-hidden="true">
              <motion.path
                d="M 2 5 C 16 1, 30 9, 44 5 C 50 3, 54 5, 56 5"
                stroke="#F5D3A8"
                strokeWidth="1.25"
                strokeLinecap="round"
                initial={{ pathLength: props.reducedMotion ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: WAVE_EASE }}
              />
            </svg>
          </div>
          <p
            className={`mt-0.5 text-[8.5px] leading-snug font-semibold tracking-[0.14em] text-[#F9DAB4] uppercase [text-shadow:0_2px_12px_rgba(5,10,22,0.98),0_1px_3px_rgba(5,10,22,0.95)] ${inter.className}`}
          >
            {props.subtitle}
          </p>
        </div>

        {/* Text resting directly on flowing wave underlines */}
        <dl className="grid grid-cols-2 gap-x-5 gap-y-2 pt-1">
          {mobileItems.map(({ item, isFullWidth, isLeftCell }) => {
            const halfAlignmentClass = isLeftCell
              ? 'col-span-1 text-right'
              : 'col-span-1 text-left';
            const alignmentClass = isFullWidth ? 'col-span-2 text-center' : halfAlignmentClass;

            return (
              <div key={item.label} className={`relative pb-2 ${alignmentClass}`}>
                <dt
                  className={`text-[8px] leading-tight font-semibold tracking-[0.11em] text-[#F8D6AC] uppercase [text-shadow:0_1px_10px_rgba(5,10,22,0.98),0_1px_3px_rgba(5,10,22,0.95)] ${inter.className}`}
                >
                  {item.label}
                </dt>
                <dd
                  className={`mt-0.5 text-[11px] leading-snug font-medium text-[#FFFFFF] [text-shadow:0_2px_12px_rgba(5,10,22,0.98),0_1px_3px_rgba(5,10,22,0.95)] ${inter.className}`}
                >
                  {item.value}
                </dd>
                <svg
                  viewBox="0 0 120 8"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-2 w-full"
                >
                  <path
                    d="M 2 4 C 28 1, 52 7, 78 4 C 94 2, 108 5, 118 4"
                    fill="none"
                    stroke="#F0C798"
                    strokeOpacity="0.82"
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            );
          })}
        </dl>
      </motion.div>
    </div>
  );
}

export function ProjectWaveOverview() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isVisible, setIsVisible] = useState(false);

  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [200, 340], [0, 1]);
  const y = useTransform(scrollY, [0, 1000], ['0%', '-15%']);
  const heroEndRef = useRef(1350);

  useEffect(() => {
    const updateHeroEnd = () => {
      const isMobile = window.innerWidth < 768;
      heroEndRef.current = isMobile ? window.innerHeight * 1.25 : window.innerHeight * 1.5;
    };
    updateHeroEnd();
    window.addEventListener('resize', updateHeroEnd, { passive: true });
    return () => {
      window.removeEventListener('resize', updateHeroEnd);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !isIntroComplete) {
      return;
    }
    const currentScroll = window.scrollY;
    setIsVisible(currentScroll >= 240 && currentScroll < heroEndRef.current);
  }, [isIntroComplete]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (!useUIStore.getState().isIntroComplete) {
      return;
    }
    const shouldShow = latest >= 240 && latest < heroEndRef.current;
    if (shouldShow !== isVisible) {
      setIsVisible(shouldShow);
    }
  });

  if (!isIntroComplete) {
    return null;
  }

  const specs: ProjectSpecItem[] = [
    { label: t('project_developer_label'), value: t('project_developer_val'), colSpan: 1 },
    { label: t('project_operator_label'), value: t('project_operator_val'), colSpan: 1 },
    { label: t('project_location_label'), value: t('project_location_val'), colSpan: 2 },
    { label: t('project_area_label'), value: t('project_area_val'), colSpan: 1 },
    { label: t('project_scale_label'), value: t('project_scale_val'), colSpan: 1 },
    { label: t('project_handover_label'), value: t('project_handover_val'), colSpan: 1 },
    { label: t('project_total_units_label'), value: t('project_total_units_val'), colSpan: 1 },
    {
      label: t('project_product_types_label'),
      value: t('project_product_types_val'),
      colSpan: 2,
    },
  ];

  const half = Math.ceil(specs.length / 2);
  const leftSpecs = specs.slice(0, half);
  const rightSpecs = specs.slice(half);
  const projectName = t('project_name');
  const projectSubtitle = t('project_subtitle');

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20 h-[120vh] w-full"
      style={{ opacity, y, willChange: 'transform' }}
    >
      {/* Desktop: Independent pure transparent flowing wave lines with text resting directly on lines */}
      <div className="pointer-events-none absolute inset-x-0 top-[68.5%] hidden -translate-y-1/2 justify-center px-14 md:flex lg:px-20">
        <AnimatePresence>
          {isVisible && (
            <motion.section
              key="alize-wave-overview"
              aria-label={projectName}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative grid h-[312px] w-full max-w-[1260px] grid-cols-[minmax(0,35%)_minmax(0,30%)_minmax(0,35%)] items-stretch lg:h-[340px]"
            >
              <FullWaveLinesSvg reducedMotion={prefersReducedMotion} />

              <dl className="relative z-10 grid grid-rows-4">
                {leftSpecs.map((item, index) => (
                  <WaveLineTextItem
                    key={item.label}
                    item={item}
                    side="left"
                    index={index}
                    reducedMotion={prefersReducedMotion}
                  />
                ))}
              </dl>

              <div className="relative z-10 flex items-center justify-center">
                <CenterTitleCrest
                  name={projectName}
                  subtitle={projectSubtitle}
                  reducedMotion={prefersReducedMotion}
                />
              </div>

              <dl className="relative z-10 grid grid-rows-4">
                {rightSpecs.map((item, index) => (
                  <WaveLineTextItem
                    key={item.label}
                    item={item}
                    side="right"
                    index={index}
                    reducedMotion={prefersReducedMotion}
                  />
                ))}
              </dl>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile: Independent transparent twin-wave lines with text resting on lines */}
      <MobileWaveOverview
        name={projectName}
        subtitle={projectSubtitle}
        specs={specs}
        reducedMotion={prefersReducedMotion}
      />
    </motion.div>
  );
}
