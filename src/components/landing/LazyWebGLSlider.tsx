'use client';

import { useInView } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useRef, useSyncExternalStore } from 'react';
import { SimpleSlider } from './SimpleSlider';

const DESKTOP_QUERY = '(min-width: 768px)';

function subscribeDesktop(onStoreChange: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener('change', onStoreChange);
  return () => {
    mql.removeEventListener('change', onStoreChange);
  };
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getDesktopServerSnapshot() {
  return false;
}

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
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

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
