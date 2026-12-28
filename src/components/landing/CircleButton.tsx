'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Link } from '@/libs/I18nNavigation';
import { lexendPeta } from '@/utils/Fonts';

type CircleButtonVariant = 'light' | 'dark' | 'primary';
type CircleButtonSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<CircleButtonSize, string> = {
  sm: 'h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36',
  md: 'h-32 w-32 sm:h-36 sm:w-36 md:h-44 md:w-44 lg:h-48 lg:w-48',
  lg: 'h-36 w-36 sm:h-44 sm:w-44 md:h-52 md:w-52 lg:h-[224px] lg:w-[224px]',
};

const VARIANT_CLASSES: Record<CircleButtonVariant, string> = {
  primary:
    'border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1] shadow-[0_18px_42px_rgba(13,45,64,0.22)] hover:border-[#356963] hover:text-[#0D2D40]',
  dark: 'border-[#0D2D40]/28 bg-transparent text-[#0D2D40] hover:border-[#0D2D40] hover:text-[#F0EBE1]',
  light:
    'border-white/45 bg-white/8 text-white backdrop-blur-sm hover:border-[#B2D4CD] hover:text-[#0D2D40]',
};

const SWEEP_CLASSES: Record<CircleButtonVariant, string> = {
  primary: 'bg-[#B2D4CD]',
  dark: 'bg-[#0D2D40]',
  light: 'bg-[#F0EBE1]',
};

const RING_STROKE_CLASSES: Record<CircleButtonVariant, string> = {
  primary: 'stroke-[#B2D4CD]',
  dark: 'stroke-[#0D2D40]',
  light: 'stroke-[#B2D4CD]',
};

/**
 * Magnetic circular editorial CTA button with GPU-spring attraction and clear
 * Primary vs Secondary visual hierarchy.
 * @param props Button text, visual variant, size, link href, and optional click handler.
 * @returns Interactive magnetic circular CTA element.
 */
export function CircleButton(props: {
  text: string;
  variant?: CircleButtonVariant;
  size?: CircleButtonSize;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 190, damping: 18, mass: 0.25 });
  const springY = useSpring(rawY, { stiffness: 190, damping: 18, mass: 0.25 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement | HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    rawX.set((e.clientX - centerX) * 0.28);
    rawY.set((e.clientY - centerY) * 0.28);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const variant: CircleButtonVariant = props.variant ?? 'dark';
  const size: CircleButtonSize = props.size ?? 'md';

  const mergedClasses = [
    'group relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-colors duration-500 will-change-transform',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    props.className ?? '',
  ].join(' ');

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 translate-y-full rounded-t-[100%] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 group-hover:rounded-none ${SWEEP_CLASSES[variant]}`}
      />
      <span className="relative z-10 flex w-[84%] flex-col items-center justify-center gap-2 text-center">
        <span
          className={`text-[8.5px] leading-snug font-medium tracking-[0.12em] text-balance uppercase transition-colors duration-500 md:text-[9.5px] ${lexendPeta.className}`}
        >
          {props.text}
        </span>
        <svg
          width="18"
          height="8"
          viewBox="0 0 28 10"
          fill="none"
          aria-hidden="true"
          className="opacity-75 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:opacity-100"
        >
          <path
            d="M23 1L27 5L23 9M27 5H1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  );

  const backgroundRing = (
    <svg
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      viewBox="0 0 100 100"
      overflow="visible"
      aria-hidden="true"
    >
      <motion.circle
        cx="50"
        cy="50"
        r="49.2"
        fill="none"
        strokeWidth="1.4"
        className={RING_STROKE_CLASSES[variant]}
        transform="rotate(-153 50 50)"
        variants={{
          rest: { pathLength: 0.12, opacity: 0.9 },
          hover: { pathLength: 0.5, opacity: 1 },
        }}
        transition={{ duration: 0.6, ease: [0.2, 0.65, 0.3, 0.9] }}
      />
      <motion.circle
        cx="50"
        cy="50"
        r="49.2"
        fill="none"
        strokeWidth="1.4"
        className={RING_STROKE_CLASSES[variant]}
        transform="rotate(27 50 50)"
        variants={{
          rest: { pathLength: 0.12, opacity: 0.9 },
          hover: { pathLength: 0.5, opacity: 1 },
        }}
        transition={{ duration: 0.6, ease: [0.2, 0.65, 0.3, 0.9] }}
      />
    </svg>
  );

  const motionProps = {
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    onClick: props.onClick,
    className: mergedClasses,
    style: { x: springX, y: springY },
    initial: 'rest' as const,
    whileHover: 'hover' as const,
    whileTap: { scale: 0.94 },
  };

  if (props.href) {
    if (props.href.startsWith('http') || props.href.startsWith('//')) {
      return (
        <motion.a href={props.href} target="_blank" rel="noopener noreferrer" {...motionProps}>
          {backgroundRing}
          {content}
        </motion.a>
      );
    }

    return (
      <Link href={props.href} prefetch={false} className="contents">
        <motion.div {...motionProps}>
          {backgroundRing}
          {content}
        </motion.div>
      </Link>
    );
  }

  return (
    <motion.div {...motionProps}>
      {backgroundRing}
      {content}
    </motion.div>
  );
}
