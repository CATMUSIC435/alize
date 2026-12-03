'use client';

import { motion } from 'framer-motion';
import React from 'react';

/** Exact custom easing from Era Residence: CustomEase.create("Out", "0.25,1,0.5,1") */
const ERA_EASE_OUT = [0.25, 1, 0.5, 1] as const;

const HEADING_ALIGN_CLASSES = {
  center: 'justify-center text-center',
  left: 'justify-start text-left',
  right: 'justify-end text-right',
} as const;

const LABEL_ALIGN_CLASSES = {
  center: 'justify-center',
  left: 'justify-start',
  right: 'justify-end',
} as const;

const CHAR_3D_VARIANTS = {
  hidden: { opacity: 0, y: '45%', rotateY: 85 },
  visible: {
    opacity: 1,
    y: '0%',
    rotateY: 0,
    transition: {
      duration: 1.05,
      ease: ERA_EASE_OUT,
    },
  },
} as const;

const PARAGRAPH_CHUNK_VARIANTS = {
  hidden: { opacity: 0, y: '110%' },
  visible: {
    opacity: 1,
    y: '0%',
    transition: {
      duration: 0.9,
      ease: ERA_EASE_OUT,
    },
  },
} as const;

const LABEL_UNIT_VARIANTS = {
  hidden: { opacity: 0, rotateX: 85, x: 10 },
  visible: {
    opacity: 1,
    rotateX: 0,
    x: 0,
    transition: {
      duration: 0.85,
      ease: ERA_EASE_OUT,
    },
  },
} as const;

const BACKFACE_STYLE: React.CSSProperties = {
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
};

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

function chunkWords(words: string[], chunkSize: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(' '));
  }
  return chunks;
}

/**
 * 3D Character / Word Heading Reveal (matches Era Residence animateTextH)
 * Animates short display headings per character and longer multi-word headings per word
 * to preserve crisp 3D Y-axis rotation while keeping DOM and GPU layer counts low.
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
  const Tag = props.as ?? 'h2';
  const words = props.text.split(' ');
  const delay = props.delay ?? 0.12;
  const useWordMode = props.text.length > 24;
  const stagger = props.stagger ?? (useWordMode ? 0.045 : 0.025);
  const justifyClass = HEADING_ALIGN_CLASSES[props.align ?? 'center'];

  return (
    <Tag className={props.className} style={props.style}>
      <motion.span
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: stagger,
              delayChildren: delay,
            },
          },
        }}
        className={`inline-flex flex-wrap ${justifyClass} [perspective:1000px]`}
      >
        {useWordMode
          ? words.map((word, wIdx) => (
              <motion.span
                key={wIdx}
                variants={CHAR_3D_VARIANTS}
                className="inline-block origin-bottom whitespace-nowrap"
                style={BACKFACE_STYLE}
              >
                {word}
                {wIdx < words.length - 1 ? '\u00A0' : ''}
              </motion.span>
            ))
          : words.map((word, wIdx) => (
              <span key={wIdx} className="inline-block whitespace-nowrap">
                {splitGraphemes(word).map((char, cIdx) => (
                  <motion.span
                    key={cIdx}
                    variants={CHAR_3D_VARIANTS}
                    className="inline-block origin-bottom"
                    style={BACKFACE_STYLE}
                  >
                    {char}
                  </motion.span>
                ))}
                {wIdx < words.length - 1 ? '\u00A0' : ''}
              </span>
            ))}
      </motion.span>
    </Tag>
  );
}

/**
 * Masked Paragraph Line Reveal (matches Era Residence animateTextP)
 * Groups words into compact visual phrases to cut DOM and Framer Motion overhead by ~70%
 * while preserving the identical bottom-up masked wave reveal.
 * @param props - Paragraph text, styling, and animation delay.
 * @returns Animated paragraph element.
 */
export function RevealParagraph(props: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) {
  const words = props.text.split(' ');
  const phrases = words.length > 12 ? chunkWords(words, 3) : words;
  const delay = props.delay ?? 0.18;
  const stagger = words.length > 12 ? 0.032 : 0.014;

  return (
    <motion.p
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={props.className}
      style={props.style}
    >
      {phrases.map((phrase, pIdx) => (
        <span key={pIdx} className="inline-block overflow-hidden pb-0.5 align-bottom">
          <motion.span variants={PARAGRAPH_CHUNK_VARIANTS} className="inline-block">
            {phrase}
            {pIdx < phrases.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </motion.p>
  );
}

function formatLabelUnit(unit: string, idx: number, total: number, useWordMode: boolean): string {
  if (useWordMode) {
    return idx < total - 1 ? `${unit}\u00A0` : unit;
  }
  return unit === ' ' ? '\u00A0' : unit;
}

/**
 * 3D Label/Tag Reveal (matches Era Residence animateTextA)
 * For uppercase eyebrow tags, subtitles, dates.
 * @param props - Label text, styling, delay, and alignment options.
 * @returns Animated label span element.
 */
export function RevealLabel(props: {
  text: string;
  className?: string;
  delay?: number;
  align?: 'center' | 'left' | 'right';
}) {
  const useWordMode = props.text.length > 18;
  const units = useWordMode ? props.text.split(' ') : splitGraphemes(props.text);
  const delay = props.delay ?? 0.08;
  const justifyClass = LABEL_ALIGN_CLASSES[props.align ?? 'center'];

  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: useWordMode ? 0.04 : 0.018,
            delayChildren: delay,
          },
        },
      }}
      className={`inline-flex flex-wrap ${justifyClass} [perspective:800px] ${props.className ?? ''}`}
    >
      {units.map((unit, idx) => (
        <motion.span
          key={idx}
          variants={LABEL_UNIT_VARIANTS}
          className="inline-block origin-bottom"
        >
          {formatLabelUnit(unit, idx, units.length, useWordMode)}
        </motion.span>
      ))}
    </motion.span>
  );
}

/**
 * Architectural Divider Line Draw-in (matches Era Residence animateLine)
 * Draws vertical or horizontal lines with clipPath / scale.
 * @param props - Line orientation, styling, and animation delay.
 * @returns Animated divider element.
 */
export function RevealLine(props: {
  direction?: 'vertical' | 'horizontal';
  className?: string;
  delay?: number;
}) {
  const isVertical = props.direction !== 'horizontal';
  const delay = props.delay ?? 0.2;

  return (
    <motion.div
      initial={{ scaleY: isVertical ? 0 : 1, scaleX: isVertical ? 1 : 0 }}
      whileInView={{ scaleY: 1, scaleX: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 1, delay, ease: ERA_EASE_OUT }}
      style={{
        transformOrigin: isVertical ? 'top center' : 'left center',
        willChange: 'transform',
      }}
      className={props.className}
    />
  );
}

/**
 * Rolling Character Nav Item Hover (matches Era Residence initNavItemHover)
 * Rolling split-flap typography effect for menu items and links on hover.
 * @param props - Navigation text, hover state, and optional styling.
 * @returns Rolling split-flap text element.
 */
export function RollingNavText(props: { text: string; isHovered: boolean; className?: string }) {
  const chars = splitGraphemes(props.text);

  return (
    <span className={`relative inline-flex overflow-hidden ${props.className ?? ''}`}>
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
              duration: 0.45,
              ease: ERA_EASE_OUT,
              delay: idx * 0.015,
            }}
            className="inline-block will-change-transform"
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </span>

      {/* Duplicate line - rolls up into view from bottom on hover */}
      <span className="pointer-events-none absolute inset-0 inline-flex">
        {chars.map((char, idx) => (
          <motion.span
            key={idx}
            initial={{ y: '115%', opacity: 0 }}
            animate={{
              y: props.isHovered ? '0%' : '115%',
              opacity: props.isHovered ? 1 : 0,
            }}
            transition={{
              duration: 0.45,
              ease: ERA_EASE_OUT,
              delay: idx * 0.015,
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
