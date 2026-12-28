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
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { HotspotBeacon } from './Hotspot';

type SpecIconId =
  | 'location'
  | 'developer'
  | 'operator'
  | 'area'
  | 'scale'
  | 'products'
  | 'handover';

type OverviewSpecItem = {
  id: SpecIconId;
  label: string;
  value: string;
};

// Signature Alizé expo easing synchronized with Header, TypographyOverlay & MenuOverlay
const ALIZE_EASE = [0.16, 1, 0.3, 1] as const;

function RevealLine(props: {
  children: React.ReactNode;
  active: boolean;
  delay: number;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <motion.span
      className={`block ${props.className ?? ''}`}
      initial={{ opacity: 0, y: props.reducedMotion ? 0 : 18 }}
      animate={
        props.active ? { opacity: 1, y: 0 } : { opacity: 0, y: props.reducedMotion ? 0 : 18 }
      }
      transition={{
        duration: props.reducedMotion ? 0.18 : 0.78,
        delay: props.active && !props.reducedMotion ? props.delay : 0,
        ease: ALIZE_EASE,
      }}
    >
      {props.children}
    </motion.span>
  );
}

function ChampagneWaveFlourish(props: { active: boolean; reducedMotion: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 380 22"
      fill="none"
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: props.active ? 1 : 0 }}
      transition={{
        duration: props.reducedMotion ? 0.18 : 0.5,
        delay: props.active ? 0.14 : 0,
      }}
      className="my-1.5 h-3 w-[180px] sm:my-2.5 sm:h-4 sm:w-[300px] md:h-5 lg:my-3 lg:w-[370px] xl:w-[410px]"
    >
      <defs>
        <linearGradient id="alize-champagne-swoosh" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#E0AC87" stopOpacity="0.08" />
          <stop offset="22%" stopColor="#F5D7B8" stopOpacity="0.95" />
          <stop offset="52%" stopColor="#E0AC87" stopOpacity="1" />
          <stop offset="82%" stopColor="#FFF6EA" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#C89B73" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Primary sculpted Sky-Void wave ribbon */}
      <motion.path
        d="M 10 10 C 68 2, 130 0, 194 10 C 258 20, 316 18, 370 7 C 318 14, 258 15, 194 7 C 130 -1, 68 4, 10 10 Z"
        fill="url(#alize-champagne-swoosh)"
        initial={{ scaleX: props.reducedMotion ? 1 : 0, opacity: 0 }}
        animate={
          props.active
            ? { scaleX: 1, opacity: 1 }
            : { scaleX: props.reducedMotion ? 1 : 0, opacity: 0 }
        }
        style={{ transformOrigin: '50% 50%' }}
        transition={{
          duration: props.reducedMotion ? 0.18 : 0.85,
          delay: props.active && !props.reducedMotion ? 0.16 : 0,
          ease: ALIZE_EASE,
        }}
      />

      {/* Secondary Mist Breeze echo line inspired by Alizé tiered terraces */}
      <motion.path
        d="M 52 17 C 110 12, 160 12, 214 17 C 266 22, 312 20, 352 14"
        fill="none"
        stroke="#B2D4CD"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.65"
        initial={{ pathLength: props.reducedMotion ? 1 : 0, opacity: 0 }}
        animate={
          props.active
            ? { pathLength: 1, opacity: 0.72 }
            : { pathLength: props.reducedMotion ? 1 : 0, opacity: 0 }
        }
        transition={{
          duration: props.reducedMotion ? 0.18 : 0.95,
          delay: props.active && !props.reducedMotion ? 0.28 : 0,
          ease: ALIZE_EASE,
        }}
      />

      {/* Luminous breeze shimmer gliding continuously along the crest */}
      {!props.reducedMotion && props.active && (
        <motion.path
          d="M 16 11 C 74 3, 134 2, 194 10 C 254 18, 312 17, 366 9"
          fill="none"
          stroke="#FFFDF9"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="44 360"
          initial={{ opacity: 0, strokeDashoffset: 404 }}
          animate={{ opacity: [0, 0.85, 0.85, 0], strokeDashoffset: [404, 0] }}
          transition={{
            duration: 3.8,
            delay: 0.9,
            repeat: Infinity,
            repeatDelay: 2.2,
            ease: 'linear',
          }}
        />
      )}
    </motion.svg>
  );
}

function SpecIcon(props: { id: SpecIconId; className?: string }) {
  const shared = `h-5 w-5 shrink-0 text-[#F5DEC0] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/spec:scale-110 sm:h-6 sm:w-6 lg:h-6 lg:w-6 xl:h-7 xl:w-7 ${props.className ?? ''}`;

  switch (props.id) {
    case 'location': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          <path
            d="M14 23C14 23 20.5 16.9 20.5 11.2C20.5 7.5 17.6 4.5 14 4.5C10.4 4.5 7.5 7.5 7.5 11.2C7.5 16.9 14 23 14 23Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="11.2" r="2.6" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M8.5 23.8C10.1 24.4 12 24.7 14 24.7C16 24.7 17.9 24.4 19.5 23.8"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </svg>
      );
    }
    case 'developer': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          <path
            d="M5 23.5H23M7.5 23.5V9.5L13.5 6.5V23.5M13.5 12H20.5V23.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.2 12V13.5M10.2 16V17.5M16.8 15.2V16.7M16.8 19V20.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    case 'operator': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          <path
            d="M4.5 12.5L9.2 8.2C10.2 7.3 11.7 7.3 12.7 8.1L14.3 9.4M23.5 12.5L18.8 8.2C17.8 7.3 16.3 7.3 15.3 8.1L12.1 10.9C11.4 11.5 11.5 12.6 12.3 13C13.1 13.4 14 13.2 14.7 12.6L16.5 11.1"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 13.5L11.5 19C12.3 19.7 13.5 19.7 14.3 19L19.8 14.2M18.2 15.6L19.6 16.9C20.2 17.5 21.1 17.4 21.6 16.8C22 16.2 21.9 15.3 21.3 14.8L19.5 13.1M15.8 17.6L17.1 18.8C17.7 19.3 18.6 19.2 19 18.6"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    case 'area': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          <rect
            x="6.5"
            y="6.5"
            width="15"
            height="15"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M6.5 10.5H10.5V6.5M21.5 17.5H17.5V21.5M10.5 17.5L17.5 10.5M14.2 10.5H17.5V13.8M13.8 17.5H10.5V14.2"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    case 'scale': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          {/* Alizé Sky-Void terraced tower silhouette */}
          <path
            d="M6.5 23.2C11.5 22.8 16.5 22.1 21.5 21.4M6.5 19.8C11.5 19.3 16.5 18.6 21.5 19.2M6.5 16.4C11.5 15.9 16.5 15.3 21.5 16.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M7 11.4C11.8 11 16.6 9.6 20.8 7.5L22.2 12.2C17.4 12.9 12.2 13.6 7 12.8V11.4Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M11 7.6C14.8 6.9 18 5.6 20.6 4.2"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    case 'products': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          <path
            d="M8.5 6.5H19.5L23.5 11.8L14 22.5L4.5 11.8L8.5 6.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 11.8H23.5M11.2 6.5L9.8 11.8L14 22.5L18.2 11.8L16.8 6.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    case 'handover': {
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={shared}>
          <rect
            x="5.5"
            y="7.5"
            width="17"
            height="15.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M9.5 5.2V8.8M18.5 5.2V8.8M5.5 12H22.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M9.5 15.8H11M13.25 15.8H14.75M17 15.8H18.5M9.5 19H11M13.25 19H14.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    default: {
      return null;
    }
  }
}

function DesktopSpecStrip(props: {
  specs: OverviewSpecItem[];
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <motion.dl
      initial="hidden"
      animate={props.active ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: props.reducedMotion ? 0 : 0.055,
            delayChildren: props.reducedMotion ? 0 : 0.2,
          },
        },
      }}
      className="hidden w-full max-w-[1120px] items-stretch lg:flex xl:max-w-[1220px]"
    >
      {props.specs.map((item, index) => (
        <motion.div
          key={item.id}
          variants={{
            hidden: { opacity: 0, y: props.reducedMotion ? 0 : 18 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: props.reducedMotion ? 0.18 : 0.72, ease: ALIZE_EASE },
            },
          }}
          className="group/spec pointer-events-auto relative flex flex-1 flex-col items-center justify-start px-3 text-center xl:px-4"
        >
          {index > 0 && (
            <motion.span
              aria-hidden="true"
              initial={{ scaleY: props.reducedMotion ? 1 : 0, opacity: 0 }}
              animate={
                props.active
                  ? { scaleY: 1, opacity: 1 }
                  : { scaleY: props.reducedMotion ? 1 : 0, opacity: 0 }
              }
              transition={{
                duration: props.reducedMotion ? 0.15 : 0.65,
                delay: props.active && !props.reducedMotion ? 0.24 + index * 0.04 : 0,
                ease: ALIZE_EASE,
              }}
              className="pointer-events-none absolute top-2 bottom-2 left-0 w-px origin-center bg-gradient-to-b from-white/10 via-[#B2D4CD]/65 to-white/10"
            />
          )}
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F0EBE1]/35 bg-[#0D2D40]/45 shadow-[0_6px_22px_rgba(13,45,64,0.35)] transition-[border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/spec:border-[#B2D4CD]/80 group-hover/spec:bg-[#0D2D40]/62 group-hover/spec:shadow-[0_0_24px_rgba(178,212,205,0.45)] xl:h-12 xl:w-12">
            <SpecIcon id={item.id} />
          </div>
          <dt
            className={`mt-3 text-[12px] leading-snug font-normal text-white/95 [text-shadow:0_2px_14px_rgba(5,12,24,0.92),0_1px_4px_rgba(5,12,24,0.88)] lg:text-[13px] xl:text-[14px] ${inter.className}`}
          >
            {item.label}
          </dt>
          <dd
            className={`mt-1 text-[13px] leading-snug font-semibold text-white [text-shadow:0_2px_16px_rgba(5,12,24,0.96),0_1px_5px_rgba(5,12,24,0.92)] lg:text-[14.5px] xl:text-[15.5px] ${inter.className}`}
          >
            {item.value}
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  );
}

function MobileSpecGrid(props: {
  specs: OverviewSpecItem[];
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <motion.dl
      initial="hidden"
      animate={props.active ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: props.reducedMotion ? 0 : 0.04,
            delayChildren: props.reducedMotion ? 0 : 0.14,
          },
        },
      }}
      className="grid w-full max-w-[740px] grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-3.5 lg:hidden"
    >
      {props.specs.map((item, idx) => {
        const isLastItem = idx === props.specs.length - 1;
        const borderClass = isLastItem
          ? 'col-span-2 flex-row justify-center gap-2.5 border-l-0 pt-1 text-left sm:col-span-1 sm:flex-col sm:gap-0 sm:border-l sm:pt-0 sm:text-center'
          : `flex-col ${idx % 2 === 0 ? 'border-l-0' : 'border-l'} ${idx % 4 === 0 ? 'sm:border-l-0' : 'sm:border-l'}`;
        return (
          <motion.div
            key={item.id}
            variants={{
              hidden: { opacity: 0, y: props.reducedMotion ? 0 : 12 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: props.reducedMotion ? 0.18 : 0.55, ease: ALIZE_EASE },
              },
            }}
            className={`flex items-center border-[#B2D4CD]/35 px-2 text-center ${borderClass}`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F0EBE1]/35 bg-[#0D2D40]/52 sm:h-10 sm:w-10">
              <SpecIcon id={item.id} className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div
              className={
                isLastItem ? 'flex flex-col sm:items-center' : 'flex flex-col items-center'
              }
            >
              <dt
                className={`text-[10.5px] leading-tight font-normal text-white/95 [text-shadow:0_2px_12px_rgba(5,12,24,0.92)] sm:mt-1.5 sm:text-xs ${
                  isLastItem ? 'mt-0' : 'mt-1'
                } ${inter.className}`}
              >
                {item.label}
              </dt>
              <dd
                className={`mt-0.5 text-[11.5px] leading-snug font-semibold text-white [text-shadow:0_2px_14px_rgba(5,12,24,0.95)] sm:text-[13px] ${inter.className}`}
              >
                {item.value}
              </dd>
            </div>
          </motion.div>
        );
      })}
    </motion.dl>
  );
}

export function ProjectWaveOverview() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const isIntroComplete = useUIStore((state) => state.isIntroComplete);
  const activeHotspotId = useUIStore((state) => state.activeHotspotId);
  const setActiveHotspotId = useUIStore((state) => state.setActiveHotspotId);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hasRevealed, setHasRevealed] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [hideThreshold, setHideThreshold] = useState(2700);
  const heroEndRef = useRef(1800);
  const hideThresholdRef = useRef(2700);

  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [180, 320], [0, 1]);
  const y = useTransform(scrollY, [180, 1000], ['0%', '-1.5%']);
  const visibility = useTransform(scrollY, (v) =>
    v < 160 || v > hideThreshold ? 'hidden' : 'visible',
  );

  useEffect(() => {
    const updateThresholds = () => {
      const isMobile = window.innerWidth < 768;
      const headerHeight = isMobile ? window.innerHeight * 1.85 : window.innerHeight * 2;
      const archHeight = window.innerWidth * 0.5;
      const nextHideThreshold = Math.round(headerHeight + archHeight + 120);
      heroEndRef.current = headerHeight;
      hideThresholdRef.current = nextHideThreshold;
      setHideThreshold(nextHideThreshold);
    };
    updateThresholds();
    window.addEventListener('resize', updateThresholds, { passive: true });
    return () => {
      window.removeEventListener('resize', updateThresholds);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !isIntroComplete) {
      return;
    }
    const currentScroll = window.scrollY;
    if (currentScroll >= 180 && currentScroll <= hideThresholdRef.current) {
      setHasRevealed(true);
    }
    setIsInteractive(currentScroll >= 200 && currentScroll < heroEndRef.current);
  }, [isIntroComplete]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (!useUIStore.getState().isIntroComplete) {
      return;
    }
    if (latest >= 180 && latest <= hideThresholdRef.current) {
      setHasRevealed(true);
    }
    const nextInteractive = latest >= 200 && latest < heroEndRef.current;
    setIsInteractive((prev) => (prev === nextInteractive ? prev : nextInteractive));
  });

  if (!isIntroComplete) {
    return null;
  }

  const mobileHotspots = [
    { id: 'sky-pool', title: t('hotspot_3_title'), positionClassName: 'left-[22%] top-[46%]' },
    { id: 'loggia', title: t('hotspot_2_title'), positionClassName: 'left-[50%] top-[64%]' },
    { id: 'facade', title: t('crafted'), positionClassName: 'left-[78%] top-[36%]' },
  ];

  const specs: OverviewSpecItem[] = [
    {
      id: 'location',
      label: t('project_spec_location_label'),
      value: t('project_spec_location_val'),
    },
    {
      id: 'developer',
      label: t('project_developer_label'),
      value: t('project_developer_val'),
    },
    {
      id: 'operator',
      label: t('project_spec_operator_label'),
      value: t('project_operator_val'),
    },
    {
      id: 'area',
      label: t('project_spec_area_label'),
      value: t('project_area_val'),
    },
    {
      id: 'scale',
      label: t('project_spec_scale_label'),
      value: t('project_spec_scale_val'),
    },
    {
      id: 'products',
      label: t('project_spec_products_label'),
      value: t('project_spec_products_val'),
    },
    {
      id: 'handover',
      label: t('project_spec_handover_label'),
      value: t('project_handover_val'),
    },
  ];

  const projectName = t('project_name');

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      style={{ opacity, y, visibility, willChange: 'transform' }}
    >
      <section
        aria-label={projectName}
        className="relative z-10 flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#0D2D40]/28 via-[#0D2D40]/18 to-[#0D2D40]/45 px-4 pt-24 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:px-8 sm:pt-24 sm:pb-7 md:bg-none md:pt-20 md:pr-12 md:pb-9 md:pl-24 lg:pt-20 lg:pb-10 lg:pl-28 xl:pt-24 xl:pb-12 xl:pl-32"
      >
        {/* TOP-LEFT EDITORIAL BRAND LOCKUP */}
        <div className="mx-auto flex w-fit max-w-[540px] flex-col items-center text-center md:mx-0 md:ml-4 lg:ml-6 lg:max-w-[640px]">
          <h2
            className={`text-4xl leading-[1.08] font-normal tracking-[0.14em] uppercase sm:text-7xl md:text-[86px] md:tracking-[0.18em] lg:text-[106px] xl:text-[120px] ${playfair.className}`}
          >
            <RevealLine active={hasRevealed} delay={0.04} reducedMotion={prefersReducedMotion}>
              <span className="inline-block bg-gradient-to-b from-[#FFFDF8] via-[#F0EBE1] to-[#D4B692] bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(13,45,64,0.72)]">
                {projectName}
              </span>
            </RevealLine>
          </h2>

          <ChampagneWaveFlourish active={hasRevealed} reducedMotion={prefersReducedMotion} />

          <p
            className={`text-[9.5px] leading-[1.6] font-medium tracking-[0.06em] text-[#F0EBE1] uppercase [text-shadow:0_2px_18px_rgba(13,45,64,0.92),0_1px_4px_rgba(13,45,64,0.88)] sm:text-[11px] sm:leading-[1.75] sm:tracking-[0.08em] md:text-[12px] lg:text-[13.5px] xl:text-[15px] ${lexendPeta.className}`}
          >
            <RevealLine active={hasRevealed} delay={0.14} reducedMotion={prefersReducedMotion}>
              {t('project_overview_subtitle_line1')}
            </RevealLine>
            <RevealLine active={hasRevealed} delay={0.22} reducedMotion={prefersReducedMotion}>
              {t('project_overview_subtitle_line2')}
            </RevealLine>
          </p>
        </div>

        {/* Mobile-only Open Tower Band for Original Circular Hotspots (guaranteed clear of brand & specs) */}
        <div className="relative my-1 min-h-[76px] w-full flex-1 md:hidden">
          {mobileHotspots.map((spot) => {
            const isSelected = activeHotspotId === spot.id;
            return (
              <div
                key={spot.id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${spot.positionClassName} ${
                  isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <motion.button
                  type="button"
                  tabIndex={isInteractive ? 0 : -1}
                  aria-hidden={!isInteractive}
                  aria-expanded={isSelected}
                  aria-label={spot.title}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  onClick={() => {
                    setActiveHotspotId(isSelected ? null : spot.id);
                  }}
                  className="group/pin relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2D4CD]"
                >
                  <AnimatePresence mode="wait">
                    <HotspotBeacon isCardOpen={isSelected} isActive={isInteractive} />
                  </AnimatePresence>
                </motion.button>
              </div>
            );
          })}
        </div>

        {/* LOWER BAND: 7-COLUMN ICON SPEC STRIP + BOTTOM-LEFT SIGNATURE */}
        <div className="flex w-full flex-col gap-3 sm:gap-6 lg:gap-7">
          <DesktopSpecStrip
            specs={specs}
            active={hasRevealed}
            reducedMotion={prefersReducedMotion}
          />
          <MobileSpecGrid specs={specs} active={hasRevealed} reducedMotion={prefersReducedMotion} />

          {/* BOTTOM-LEFT SIGNATURE LINE */}
          <div className="w-fit max-w-full">
            <div className="flex items-center gap-4 sm:gap-5">
              <RevealLine active={hasRevealed} delay={0.36} reducedMotion={prefersReducedMotion}>
                <span
                  className={`text-lg leading-none font-normal tracking-[0.26em] text-white uppercase [text-shadow:0_2px_16px_rgba(5,12,24,0.9)] sm:text-3xl lg:text-[32px] xl:text-[36px] ${playfair.className}`}
                >
                  {projectName}
                </span>
              </RevealLine>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: prefersReducedMotion ? 1 : 0, opacity: 0 }}
                animate={
                  hasRevealed
                    ? { scaleX: 1, opacity: 1 }
                    : { scaleX: prefersReducedMotion ? 1 : 0, opacity: 0 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.18 : 0.85,
                  delay: hasRevealed && !prefersReducedMotion ? 0.42 : 0,
                  ease: ALIZE_EASE,
                }}
                className="h-px flex-1 origin-left bg-gradient-to-r from-[#F2CFA9]/85 via-white/60 to-white/15"
              />
            </div>
            <p
              className={`mt-1 text-[9.5px] leading-snug font-medium tracking-[0.09em] text-white/95 uppercase [text-shadow:0_2px_14px_rgba(5,12,24,0.92)] sm:mt-1.5 sm:text-xs sm:tracking-[0.1em] lg:text-[13px] xl:text-[14px] ${inter.className}`}
            >
              <RevealLine active={hasRevealed} delay={0.44} reducedMotion={prefersReducedMotion}>
                {t('project_overview_footer_tagline')}
              </RevealLine>
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
