'use client';

import { useInView } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { SimpleSlider } from './SimpleSlider';

const DynamicWebGLSlider = dynamic(
  async () => {
    const mod = await import('./WebGLSlider');
    return mod.WebGLSlider;
  },
  {
    ssr: false,
  },
);

/**
 * Responsive Slider wrapper:
 * - On mobile (< 768px): Uses pure CSS/Image SimpleSlider to avoid Three.js bundle and WebGL context overhead.
 * - On desktop (>= 768px): Lazily mounts DynamicWebGLSlider strictly on scroll proximity (1200px lookahead)
 *   so Three.js & GPU textures never compete with the Hero intro animation or LCP.
 * @param props - Slider configuration properties.
 * @returns Responsive slider wrapper element.
 */
export function LazyWebGLSlider(props: {
  images: string[];
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  hideControls?: boolean;
  absoluteFill?: boolean;
  fullHeight?: boolean;
  alignRight?: boolean;
  controlsLeft?: boolean;
  noRounded?: boolean;
  autoplay?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { margin: '1200px', once: true });
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkIsDesktop = () => {
      setIsDesktop(typeof window !== 'undefined' && window.innerWidth >= 768);
    };
    checkIsDesktop();
    window.addEventListener('resize', checkIsDesktop, { passive: true });
    return () => {
      window.removeEventListener('resize', checkIsDesktop);
    };
  }, []);

  const wrapperClass = props.absoluteFill ? 'absolute inset-0 h-full w-full' : 'w-full';

  if (!isDesktop || !isInView) {
    return (
      <div ref={containerRef} className={wrapperClass}>
        <SimpleSlider {...props} />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={wrapperClass}>
      <DynamicWebGLSlider {...props} />
    </div>
  );
}
