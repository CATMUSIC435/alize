'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ALIZE_EASE } from '@/components/landing/RevealText';

/** Official Alizé Residence Brand Guidelines (VN Version) palette tokens */
const ALIZE_COLORS = {
  deepBlue: '#0D2D40',
  mistBreeze: '#B2D4CD',
  ivory: '#F0EBE1',
} as const;

type MotifTone = 'deepBlue' | 'mistBreeze' | 'ivory' | 'onMist';

const MARK_FILL_MAP: Record<MotifTone, { primary: string; secondary: string }> = {
  deepBlue: { primary: ALIZE_COLORS.deepBlue, secondary: ALIZE_COLORS.deepBlue },
  mistBreeze: { primary: ALIZE_COLORS.mistBreeze, secondary: ALIZE_COLORS.ivory },
  ivory: { primary: ALIZE_COLORS.ivory, secondary: ALIZE_COLORS.mistBreeze },
  onMist: { primary: ALIZE_COLORS.deepBlue, secondary: ALIZE_COLORS.deepBlue },
};

const MARK_LAYER_VARIANTS = {
  hidden: { opacity: 0, y: 10 },
  visible: (idx: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.72,
      delay: 0.06 * idx,
      ease: ALIZE_EASE,
    },
  }),
};

/**
 * Architectural "Sky Void" Symbol Mark inspired by Page 4 of the Alizé Brand Guidelines.
 * Renders the 3 lower layered coastal terraces, the open Sky Void breathing gap,
 * and the 3 rising cantilevered decks in clean vector geometry.
 * @param props - Visual tone, pixel size, and optional styling.
 * @returns Animated Alizé Sky-Void SVG emblem.
 */
export function AlizeSkyVoidMark(props: { tone?: MotifTone; size?: number; className?: string }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const tone = props.tone ?? 'deepBlue';
  const size = props.size ?? 44;
  const palette = MARK_FILL_MAP[tone];

  return (
    <motion.div
      initial={prefersReducedMotion ? 'visible' : 'hidden'}
      whileInView="visible"
      whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.06 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className={`group/mark relative inline-flex items-center justify-center ${props.className ?? ''}`}
    >
      <svg
        width={size}
        height={Math.round(size * 1.18)}
        viewBox="0 0 64 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-[filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/mark:drop-shadow-[0_6px_16px_rgba(77,150,148,0.38)]"
      >
        {/* Upper rising cantilevered decks (Sky Void crown with gentle ambient breathing lift) */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -2.2, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.path
            custom={5}
            variants={MARK_LAYER_VARIANTS}
            d="M36.5 8.5L51.5 2C52.6 1.5 53.8 2.1 54.1 3.2L57.5 14.5C54.6 9.8 50.8 7.5 47.2 8.7L36.5 12.2V8.5Z"
            fill={palette.primary}
          />
          <motion.path
            custom={4}
            variants={MARK_LAYER_VARIANTS}
            d="M11 19.5C24.5 18.8 36.2 15.8 49.4 9.5C50.7 8.9 52.1 9.5 52.6 10.8L57.2 22.8C53.6 17.8 49.8 15.5 45.6 17.2C34.2 21.8 22.8 24.4 11 24.8V19.5Z"
            fill={palette.primary}
          />
          <motion.path
            custom={3}
            variants={MARK_LAYER_VARIANTS}
            d="M11 28.2C23.8 27.6 35.8 24.2 46.8 18.8C48.1 18.2 49.6 18.8 50.1 20.1L56.2 35.2C44.8 36.4 33.4 38.2 26.8 38.6C21.4 38.9 15.6 35.2 11 32.4V28.2Z"
            fill={palette.secondary}
          />
        </motion.g>

        {/* Lower 3 sweeping coastal wave terraces */}
        <motion.path
          custom={2}
          variants={MARK_LAYER_VARIANTS}
          d="M11 47.4C21.6 46.8 31.8 45.6 41.2 44.4C44.5 44 47.2 45.2 53.2 48.2C47.8 47.2 44.2 47.4 40.2 48C30.8 49.4 20.8 50.8 11 51.8V47.4Z"
          fill={palette.primary}
        />
        <motion.path
          custom={1}
          variants={MARK_LAYER_VARIANTS}
          d="M11 55.6C21.6 54.9 31.8 53.6 41 52.4C44.4 52 47.2 53.3 53.6 56.6C48 55.5 44.2 55.7 40 56.3C30.8 57.7 20.8 59.1 11 60.2V55.6Z"
          fill={palette.primary}
        />
        <motion.path
          custom={0}
          variants={MARK_LAYER_VARIANTS}
          d="M11 64C21.4 63.3 31.4 62.1 40.4 61C43.2 60.6 45.6 61.4 49.4 63.1C44.8 63 42.1 63.6 38.6 64.4C29.4 66.4 19.8 68.1 11 69.2V64Z"
          fill={palette.primary}
          fillOpacity="0.86"
        />
      </svg>
    </motion.div>
  );
}
