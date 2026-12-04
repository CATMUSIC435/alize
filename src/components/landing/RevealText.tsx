'use client';

import { motion, useReducedMotion } from 'framer-motion';
import React from 'react';

/** Unified architectural deceleration curve across Alizé Residence */
export const ALIZE_EASE = [0.16, 1, 0.3, 1] as const;

const REVEAL_VIEWPORT = { once: true, amount: 0.15 } as const;

const HEADING_ALIGN_CLASSES = {
  center: 'justify-center text-center',
  left: 'justify-start text-left',
  right: 'justify-end text-right',
} as const;

const LABEL_ALIGN_CLASSES = {
  center: 'justify-center text-center',
  left: 'justify-start text-left',
  right: 'justify-end text-right',
} as const;

const WORD_MASK_VARIANTS = {
  hidden: { opacity: 0, y: '108%' },
  visible: {
    opacity: 1,
    y: '0%',
    transition: {
      duration: 0.82,
      ease: ALIZE_EASE,
    },
  },
} as const;

const LABEL_MASK_VARIANTS = {
  hidden: { opacity: 0, y: '105%' },
  visible: {
    opacity: 1,
    y: '0%',
    transition: {
      duration: 0.72,
      ease: ALIZE_EASE,
    },
  },
} as const;

const graphemeSegmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

function splitGraphemes(text: string): string[] {
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(text), (part) => part.segment);
  }
  return text.match(/[\s\S]/gu) ?? [];
}

/**
 * Masked Baseline Word Heading Reveal
 * Smoothly slides each word upward out of a generous diacritic-safe mask using GPU-only
 * transforms so Vietnamese ascenders, accents, and descenders remain razor-sharp at 60fps.
 * @param props - Heading text, tag, styling, and animation options.
 * @returns Animated heading element.
 */
export function RevealHeading(props: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  stagger?: number;
  align?: 'center' | 'left' | 'right';
}) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = props.as ?? 'h2';
  const lines = props.text.split('\n');
  const totalWords = lines.reduce(
    (sum, line) => sum + line.trim().split(/\s+/u).filter(Boolean).length,
    0,
  );
  const delay = props.delay ?? 0.08;
  const defaultStagger = totalWords > 14 ? 0.02 : 0.036;
  const stagger = props.stagger ?? defaultStagger;
  const justifyClass = HEADING_ALIGN_CLASSES[props.align ?? 'center'];

  if (prefersReducedMotion) {
    return (
      <Tag className={props.className} style={props.style}>
        {props.text}
      </Tag>
    );
  }

  return (
    <Tag className={props.className} style={props.style}>
      <motion.span
        initial="hidden"
        whileInView="visible"
        viewport={REVEAL_VIEWPORT}
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: stagger,
              delayChildren: delay,
            },
          },
        }}
        className={`inline-flex flex-wrap indent-0 ${justifyClass}`}
      >
        {lines.map((line, lineIdx) => {
          const words = line.trim().split(/\s+/u).filter(Boolean);
          return (
            <React.Fragment key={lineIdx}>
              {words.map((word, wIdx) => (
                <span
                  key={`${lineIdx}-${wIdx}`}
                  className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-bottom"
                >
                  <motion.span
                    variants={WORD_MASK_VARIANTS}
                    className="inline-block whitespace-nowrap"
                  >
                    {word}
                    {wIdx < words.length - 1 ? '\u00A0' : ''}
                  </motion.span>
                </span>
              ))}
              {lineIdx < lines.length - 1 ? (
                <span aria-hidden="true" className="h-0 basis-full" />
              ) : null}
            </React.Fragment>
          );
        })}
      </motion.span>
    </Tag>
  );
}

/**
 * Silky Editorial Paragraph Reveal
 * Single-pass GPU fade-and-glide reveal that preserves natural typography flow, kerning,
 * and Vietnamese diacritics without choppy word chunking.
 * @param props - Paragraph text, styling, and animation delay.
 * @returns Animated paragraph element.
 */
export function RevealParagraph(props: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const delay = props.delay ?? 0.14;

  if (prefersReducedMotion) {
    return (
      <p className={props.className} style={props.style}>
        {props.text}
      </p>
    );
  }

  return (
    <motion.p
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.85, delay, ease: ALIZE_EASE }}
      className={props.className}
      style={props.style}
    >
      {props.text}
    </motion.p>
  );
}

/**
 * Masked Eyebrow Label Reveal
 * Clean single-block baseline glide for uppercase eyebrow tags, subtitles, and dates.
 * @param props - Label text, styling, delay, and alignment options.
 * @returns Animated label span element.
 */
export function RevealLabel(props: {
  text: string;
  className?: string;
  delay?: number;
  align?: 'center' | 'left' | 'right';
}) {
  const prefersReducedMotion = useReducedMotion();
  const delay = props.delay ?? 0.06;
  const alignClass = LABEL_ALIGN_CLASSES[props.align ?? 'center'];

  if (prefersReducedMotion) {
    return (
      <span className={`inline-flex flex-wrap ${alignClass} ${props.className ?? ''}`}>
        {props.text}
      </span>
    );
  }

  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={REVEAL_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
          },
        },
      }}
      className={`-my-[0.18em] inline-flex overflow-hidden py-[0.18em] indent-0 ${alignClass} ${props.className ?? ''}`}
    >
      <motion.span variants={LABEL_MASK_VARIANTS} className="inline-block">
        {props.text}
      </motion.span>
    </motion.span>
  );
}

/**
 * Architectural Divider Line Draw-in
 * Draws vertical or horizontal lines smoothly with GPU scale transforms.
 * @param props - Line orientation, styling, and animation delay.
 * @returns Animated divider element.
 */
export function RevealLine(props: {
  direction?: 'vertical' | 'horizontal';
  className?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isVertical = props.direction !== 'horizontal';
  const delay = props.delay ?? 0.16;

  if (prefersReducedMotion) {
    return <div className={props.className} />;
  }

  return (
    <motion.div
      initial={{ scaleY: isVertical ? 0 : 1, scaleX: isVertical ? 1 : 0 }}
      whileInView={{ scaleY: 1, scaleX: 1 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.95, delay, ease: ALIZE_EASE }}
      style={{
        transformOrigin: isVertical ? 'top center' : 'left center',
      }}
      className={props.className}
    />
  );
}

/**
 * Rolling Character Nav Item Hover (matches Era Residence initNavItemHover)
 * Rolling split-flap typography effect for menu items and links on hover with
 * vertical headroom so Vietnamese diacritics stay unclipped during the roll.
 * @param props - Navigation text, hover state, and optional styling.
 * @returns Rolling split-flap text element.
 */
export function RollingNavText(props: { text: string; isHovered: boolean; className?: string }) {
  const chars = splitGraphemes(props.text);

  return (
    <span
      className={`relative -my-[0.12em] inline-flex overflow-hidden py-[0.12em] ${props.className ?? ''}`}
    >
      {/* Primary line - rolls up out of view on hover */}
      <span className="inline-flex">
        {chars.map((char, idx) => (
          <motion.span
            key={idx}
            animate={{
              y: props.isHovered ? '-115%' : '0%',
              opacity: props.isHovered ? 0 : 1,
            }}
            transition={{
              duration: 0.42,
              ease: ALIZE_EASE,
              delay: idx * 0.012,
            }}
            className="inline-block will-change-transform"
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </span>

      {/* Duplicate line - rolls up into view from bottom on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 inline-flex py-[0.12em]"
      >
        {chars.map((char, idx) => (
          <motion.span
            key={idx}
            initial={{ y: '115%', opacity: 0, visibility: 'hidden' }}
            animate={
              props.isHovered
                ? { y: '0%', opacity: 1, visibility: 'visible' }
                : { y: '115%', opacity: 0, transitionEnd: { visibility: 'hidden' } }
            }
            transition={{
              duration: 0.42,
              ease: ALIZE_EASE,
              delay: idx * 0.012,
            }}
            className="inline-block will-change-transform"
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </span>
    </span>
  );
}
