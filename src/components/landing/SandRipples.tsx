'use client';

import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const createRibbonPaths = (isLeft: boolean) => {
  const paths = [];
  const numLines = 22;

  for (let i = 0; i < numLines; i += 1) {
    const tNorm = i / (numLines - 1) - 0.5;
    const bandShift = Math.floor(i / 7) * 20;
    const groupOffset = Math.sin(i * 0.3) * 26 + bandShift;
    const startX = (isLeft ? 8 : 492) + (isLeft ? 1 : -1) * (groupOffset + i * 3.4);
    const amp = isLeft ? 1 : -1;

    const inSway = 215 * amp + Math.cos(i * 0.18) * 48;
    const outSway = 32 * amp + Math.sin(i * 0.24) * 34;

    const p0X = startX + outSway;
    const p1X = startX + inSway;
    const p2X = startX + outSway * 0.85;
    const p3X = startX + inSway * 1.05;
    const p4X = startX + outSway;

    const d = `M ${p0X},-1000 
               C ${p0X},-200 ${p1X},400 ${p1X},1400
               C ${p1X},2200 ${p2X},2200 ${p2X},3000
               C ${p2X},3800 ${p3X},3800 ${p3X},4600
               C ${p3X},5400 ${p4X},5400 ${p4X},6200`;

    const centerWeight = 1 - Math.abs(tNorm) * 1.3;
    paths.push({
      d,
      opacity: Number(Math.max(0.08, Math.min(0.32, 0.08 + centerWeight * 0.22)).toFixed(4)),
      strokeWidth: i % 5 === 0 ? 1.05 : 0.55,
    });
  }
  return paths;
};

const LEFT_RIBBON_PATHS = createRibbonPaths(true);
const RIGHT_RIBBON_PATHS = createRibbonPaths(false);

export function SandRipples(props: { position?: 'left' | 'right'; tone?: 'deepBlue' | 'mist' }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { margin: '200px' });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isLeft = (props.position ?? 'left') === 'left';
  const strokeColor = props.tone === 'mist' ? '#B2D4CD' : '#3C8184';
  const highlightColor = props.tone === 'mist' ? '#F6F3EC' : '#F6F3EC';
  const ribbonPaths = isLeft ? LEFT_RIBBON_PATHS : RIGHT_RIBBON_PATHS;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const waveShiftY = useTransform(scrollYProgress, [0, 1], isLeft ? [-45, 55] : [55, -45]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute top-[-1400px] bottom-[-800px] z-0 w-[45vw] max-w-[820px] overflow-hidden opacity-65 ${
        isLeft ? 'left-0' : 'right-0'
      }`}
    >
      <motion.svg
        viewBox="0 -1600 500 5600"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{
          y: prefersReducedMotion ? 0 : waveShiftY,
          willChange: 'transform',
        }}
        animate={
          isInView && !prefersReducedMotion
            ? {
                x: isLeft ? [0, 18, 0] : [0, -18, 0],
              }
            : undefined
        }
        transition={{
          duration: 9,
          ease: 'easeInOut',
          repeat: Infinity,
        }}
      >
        {ribbonPaths.map((path, i) => (
          <path
            key={i}
            d={path.d}
            fill="none"
            stroke={i % 4 === 0 ? highlightColor : strokeColor}
            strokeWidth={path.strokeWidth}
            opacity={path.opacity}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </motion.svg>
    </div>
  );
}
