'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useId, useRef } from 'react';
import { ALIZE_EASE } from '@/components/landing/RevealText';

type BougainvilleaVariant = '01' | '02' | '03' | '04' | '05' | '06';
type WaveSplashTone = 'coastal' | 'onMist';

type SplashStroke = {
  d: string;
  width: number;
  delay: number;
  duration: number;
  role: 'crest' | 'swell' | 'foam';
};

type SprayDroplet = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotate: number;
  delay: number;
  driftX: number;
  driftY: number;
};

/**
 * Composition A (variants 01, 03, 05): Triple cascading wave burst with scalloped foam crests
 * and airborne sea-spray droplets inspired by Reference Image 3.
 */
const TRIPLE_SURGE_STROKES: readonly SplashStroke[] = [
  // Grand towering back wave outer arch + curling scalloped frothy foam crest
  {
    d: 'M 64 214 C 66 96, 152 24, 248 26 C 324 28, 376 74, 386 130 C 392 162, 376 196, 354 198 C 338 199, 326 186, 330 168 C 316 178, 294 176, 286 158 C 272 168, 248 162, 244 138 C 228 148, 206 140, 204 118 C 188 128, 166 120, 166 100 C 142 110, 114 146, 98 200',
    width: 3.1,
    delay: 0.14,
    duration: 1.35,
    role: 'crest',
  },
  // Grand wave inner hollow curling belly sweeping cleanly to the right outflow
  {
    d: 'M 272 152 C 244 192, 246 254, 292 288 C 330 316, 378 320, 412 318',
    width: 2.6,
    delay: 0.24,
    duration: 1.15,
    role: 'crest',
  },
  // Parallel inner current lines sweeping through the grand wave belly
  {
    d: 'M 232 134 C 194 184, 198 262, 256 308 C 296 338, 356 346, 412 344',
    width: 2.1,
    delay: 0.3,
    duration: 1.15,
    role: 'swell',
  },
  {
    d: 'M 250 168 C 224 206, 228 260, 266 292',
    width: 1.65,
    delay: 0.38,
    duration: 0.9,
    role: 'foam',
  },
  {
    d: 'M 196 104 C 168 124, 152 154, 146 184',
    width: 1.65,
    delay: 0.34,
    duration: 0.85,
    role: 'foam',
  },
  {
    d: 'M 218 228 C 224 252, 236 274, 252 290',
    width: 1.45,
    delay: 0.44,
    duration: 0.75,
    role: 'foam',
  },

  // Middle breaking wave arching forward with frothy scalloped crest
  {
    d: 'M 22 312 C 18 226, 76 176, 144 182 C 192 186, 224 214, 224 244 C 224 260, 208 268, 194 260 C 188 274, 168 276, 156 264 C 144 274, 126 268, 122 252 C 104 260, 84 252, 80 236 C 64 244, 48 266, 44 298',
    width: 2.8,
    delay: 0.08,
    duration: 1.25,
    role: 'crest',
  },
  // Middle wave internal vertical current curves
  {
    d: 'M 94 246 C 88 266, 90 288, 98 308',
    width: 1.6,
    delay: 0.32,
    duration: 0.8,
    role: 'swell',
  },
  {
    d: 'M 142 266 C 142 284, 150 304, 164 322',
    width: 1.6,
    delay: 0.36,
    duration: 0.8,
    role: 'swell',
  },

  // Lower front wave crest surging up from bottom-left corner
  {
    d: 'M 12 364 C 24 314, 68 288, 118 294 C 154 298, 178 320, 178 344 C 178 358, 162 364, 150 356 C 142 366, 124 366, 114 354 C 98 362, 78 356, 72 342',
    width: 2.5,
    delay: 0,
    duration: 1.1,
    role: 'crest',
  },
  // Flowing base shoreline contour sweeping outward right
  {
    d: 'M 184 358 C 244 338, 318 342, 410 364',
    width: 2.1,
    delay: 0.28,
    duration: 1.05,
    role: 'swell',
  },
];

const TRIPLE_SURGE_DROPLETS: readonly SprayDroplet[] = [
  { cx: 56, cy: 112, rx: 8, ry: 11, rotate: 28, delay: 0.5, driftX: -8, driftY: -14 },
  { cx: 36, cy: 144, rx: 6.5, ry: 9, rotate: 22, delay: 0.65, driftX: -6, driftY: -11 },
  { cx: 356, cy: 230, rx: 7.5, ry: 11, rotate: -18, delay: 0.55, driftX: 6, driftY: 12 },
  { cx: 368, cy: 262, rx: 5.5, ry: 8.5, rotate: -10, delay: 0.72, driftX: 8, driftY: 14 },
  { cx: 320, cy: 52, rx: 5, ry: 7.5, rotate: 36, delay: 0.8, driftX: 9, driftY: -10 },
];

/**
 * Composition B (variants 02, 04, 06): Twin cresting ocean waves rising over sweeping
 * base swells with scalloped foam crests and curving belly currents (Reference Images 1 & 2).
 */
const TWIN_SWELL_STROKES: readonly SplashStroke[] = [
  // Taller right main breaking wave arch + frothy scalloped crest
  {
    d: 'M 152 134 C 194 46, 274 18, 344 34 C 392 46, 424 84, 422 126 C 420 148, 404 162, 388 158 C 378 156, 372 144, 376 130 C 362 140, 342 138, 336 120 C 322 130, 300 124, 296 104 C 282 114, 262 108, 258 90 C 234 96, 206 112, 186 144',
    width: 3,
    delay: 0.14,
    duration: 1.35,
    role: 'crest',
  },
  // Main right wave hollow underside sweeping down to bottom-right
  {
    d: 'M 332 126 C 306 168, 314 224, 368 258 C 398 276, 426 286, 452 292',
    width: 2.5,
    delay: 0.24,
    duration: 1.15,
    role: 'crest',
  },
  // Main right wave curving inner current lines
  {
    d: 'M 252 106 C 228 156, 236 220, 286 266',
    width: 2,
    delay: 0.3,
    duration: 1,
    role: 'swell',
  },
  {
    d: 'M 284 128 C 266 168, 272 218, 312 254',
    width: 1.65,
    delay: 0.36,
    duration: 0.9,
    role: 'foam',
  },
  {
    d: 'M 224 104 C 206 134, 204 168, 212 198',
    width: 1.55,
    delay: 0.4,
    duration: 0.85,
    role: 'foam',
  },

  // Left foreground cresting wave arching upward + scalloped foam cap
  {
    d: 'M 14 236 C 12 142, 74 88, 138 96 C 186 102, 222 136, 222 174 C 222 194, 206 206, 190 202 C 178 198, 174 186, 178 174 C 166 184, 146 180, 142 164 C 128 172, 108 166, 106 150 C 90 158, 72 150, 72 134 C 50 148, 34 184, 34 228',
    width: 2.9,
    delay: 0.04,
    duration: 1.25,
    role: 'crest',
  },
  // Left wave inner curling belly lines
  {
    d: 'M 136 176 C 124 212, 144 258, 198 274',
    width: 2.1,
    delay: 0.26,
    duration: 1,
    role: 'swell',
  },
  {
    d: 'M 94 160 C 78 204, 98 258, 158 286',
    width: 1.75,
    delay: 0.32,
    duration: 0.95,
    role: 'swell',
  },
  {
    d: 'M 54 172 C 44 218, 68 272, 126 300',
    width: 1.55,
    delay: 0.38,
    duration: 0.9,
    role: 'foam',
  },

  // Sweeping layered ocean base swells flowing across the bottom
  {
    d: 'M 14 236 C 28 310, 112 346, 196 312 C 266 284, 326 254, 444 294',
    width: 2.5,
    delay: 0.18,
    duration: 1.25,
    role: 'crest',
  },
  {
    d: 'M 106 322 C 188 328, 256 276, 336 292 C 378 300, 412 318, 448 326',
    width: 2,
    delay: 0.28,
    duration: 1.1,
    role: 'swell',
  },
  {
    d: 'M 184 334 C 242 324, 286 350, 352 344 C 384 340, 412 332, 434 324',
    width: 1.55,
    delay: 0.38,
    duration: 0.95,
    role: 'foam',
  },
];

const TWIN_SWELL_DROPLETS: readonly SprayDroplet[] = [
  { cx: 178, cy: 64, rx: 6, ry: 8.5, rotate: 24, delay: 0.55, driftX: -6, driftY: -12 },
  { cx: 428, cy: 174, rx: 6.5, ry: 9.5, rotate: -20, delay: 0.62, driftX: 7, driftY: 11 },
  { cx: 406, cy: 48, rx: 5, ry: 7, rotate: 34, delay: 0.74, driftX: 8, driftY: -9 },
];

const SPLASH_PALETTES: Record<WaveSplashTone, { crest: string; swell: string; foam: string }> = {
  coastal: {
    crest: '#3D8989',
    swell: '#6CB4AE',
    foam: '#9CD2CB',
  },
  onMist: {
    crest: '#2F7275',
    swell: '#589D9B',
    foam: '#F6F3EC',
  },
};

function parseSeconds(raw?: string, fallback = 7.5): number {
  if (!raw) {
    return fallback;
  }
  const num = Number.parseFloat(raw);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

/**
 * Animated Surging Ocean Wave SVG Accent ("Sóng trào ra").
 * Replaces the legacy bougainvillea floral PNGs sitewide with vivid pure line-art cresting
 * ocean waves, scalloped foam caps, curving inner currents, and splashing airborne droplets
 * inspired by the Alizé coastal aesthetic.
 * @param props - Variant selector, tone, sizing, and sway timing options.
 * @returns Living SVG ocean wave splash element.
 */
export function BougainvilleaAccent(props: {
  variant: BougainvilleaVariant;
  tone?: WaveSplashTone;
  className?: string;
  imgClassName?: string;
  alt?: string;
  swayDuration?: string;
  swayDelay?: string;
  originClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { margin: '250px' });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const uid = useId().replaceAll(':', '');
  const isTriple = props.variant === '01' || props.variant === '03' || props.variant === '05';
  const strokes = isTriple ? TRIPLE_SURGE_STROKES : TWIN_SWELL_STROKES;
  const droplets = isTriple ? TRIPLE_SURGE_DROPLETS : TWIN_SWELL_DROPLETS;
  const viewBox = isTriple ? '0 0 420 380' : '0 0 460 360';
  const palette = SPLASH_PALETTES[props.tone ?? 'coastal'];
  const cycleSeconds = parseSeconds(props.swayDuration, 7.6);
  const shouldAnimate = isInView && !prefersReducedMotion;

  const strokeUrl = (role: SplashStroke['role']) => {
    if (role === 'foam') {
      return `url(#surge-foam-${uid})`;
    }
    if (role === 'swell') {
      return `url(#surge-swell-${uid})`;
    }
    return `url(#surge-crest-${uid})`;
  };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${props.className ?? ''}`}
    >
      <div
        style={{
          animationDuration: `${cycleSeconds}s`,
          animationDelay: props.swayDelay ?? '0s',
          animationPlayState: shouldAnimate ? 'running' : 'paused',
          willChange: shouldAnimate ? 'transform' : 'auto',
        }}
        className={`animate-bougainvillea-sway h-full w-full ${props.originClassName ?? 'origin-bottom-left'} ${props.imgClassName ?? ''}`}
      >
        <motion.svg
          viewBox={viewBox}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible opacity-65"
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          <defs>
            <linearGradient id={`surge-crest-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.swell} stopOpacity="0.45" />
              <stop offset="48%" stopColor={palette.crest} stopOpacity="0.95" />
              <stop offset="100%" stopColor={palette.foam} stopOpacity="0.92" />
            </linearGradient>

            <linearGradient id={`surge-swell-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.swell} stopOpacity="0.3" />
              <stop offset="55%" stopColor={palette.swell} stopOpacity="0.85" />
              <stop offset="100%" stopColor={palette.crest} stopOpacity="0.72" />
            </linearGradient>

            <linearGradient id={`surge-foam-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.foam} stopOpacity="0.95" />
              <stop offset="100%" stopColor={palette.swell} stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Surging ocean wave crests, foam caps & inner currents */}
          {strokes.map((stroke, idx) => (
            <motion.path
              key={idx}
              d={stroke.d}
              fill="none"
              stroke={strokeUrl(stroke.role)}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={{
                hidden: { pathLength: 0, opacity: 0 },
                visible: {
                  pathLength: 1,
                  opacity: 1,
                  transition: {
                    pathLength: {
                      duration: stroke.duration,
                      delay: stroke.delay,
                      ease: ALIZE_EASE,
                    },
                    opacity: { duration: 0.45, delay: stroke.delay },
                  },
                },
              }}
            />
          ))}

          {/* Dancing airborne sea-spray droplets popping off the breaking wave crests */}
          {droplets.map((drop, idx) => (
            <motion.g
              key={idx}
              variants={{
                hidden: { opacity: 0, scale: 0.2 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  transition: { duration: 0.65, delay: drop.delay, ease: ALIZE_EASE },
                },
              }}
            >
              <motion.ellipse
                cx={drop.cx}
                cy={drop.cy}
                rx={drop.rx}
                ry={drop.ry}
                transform={`rotate(${drop.rotate} ${drop.cx} ${drop.cy})`}
                fill="none"
                stroke={palette.crest}
                strokeWidth="2.1"
                animate={
                  shouldAnimate
                    ? {
                        x: [0, drop.driftX, 0],
                        y: [0, drop.driftY, 0],
                        opacity: [0.4, 0.95, 0.4],
                      }
                    : undefined
                }
                transition={{
                  duration: 3.8 + idx * 0.45,
                  delay: drop.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </motion.g>
          ))}
        </motion.svg>
      </div>
    </div>
  );
}
