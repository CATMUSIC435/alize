'use client';

import { useInView } from 'framer-motion';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { SimpleSlider } from './SimpleSlider';
import type { WebGLSlider as WebGLSliderComponent } from './WebGLSlider';

type WebGLSliderType = typeof WebGLSliderComponent;

const DESKTOP_QUERY = '(min-width: 768px)';

let cachedWebGLSlider: WebGLSliderType | null = null;
let pendingWebGLImport: Promise<WebGLSliderType> | null = null;

async function fetchWebGLSlider(): Promise<WebGLSliderType> {
  const mod = await import('./WebGLSlider');
  cachedWebGLSlider = mod.WebGLSlider;
  return mod.WebGLSlider;
}

async function loadWebGLSlider(): Promise<WebGLSliderType> {
  if (cachedWebGLSlider) {
    return cachedWebGLSlider;
  }
  pendingWebGLImport ??= fetchWebGLSlider();
  return await pendingWebGLImport;
}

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

/**
 * Responsive Slider wrapper with zero-CLS progressive WebGL upgrade:
 * - On mobile (< 768px): Uses lightweight SimpleSlider without WebGL context overhead.
 * - On desktop (>= 768px): Keeps SimpleSlider mounted at exact layout dimensions while the
 *   WebGLSlider chunk loads on scroll proximity, eliminating mid-scroll height collapses and flashes.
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
  const isInView = useInView(containerRef, { margin: '500px', once: true });
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );
  const [LoadedWebGLSlider, setLoadedWebGLSlider] = useState<WebGLSliderType | null>(
    () => cachedWebGLSlider,
  );
  const [uncontrolledIndex, setUncontrolledIndex] = useState(props.activeIndex ?? 0);

  useEffect(() => {
    let active = true;
    const hydrateWebGL = async () => {
      const component = await loadWebGLSlider();
      if (active) {
        setLoadedWebGLSlider(() => component);
      }
    };
    if (isDesktop && isInView && !LoadedWebGLSlider) {
      void hydrateWebGL();
    }
    return () => {
      active = false;
    };
  }, [isDesktop, isInView, LoadedWebGLSlider]);

  const wrapperClass = props.absoluteFill ? 'absolute inset-0 h-full w-full' : 'w-full';
  const isControlled = props.activeIndex !== undefined;
  const resolvedIndex = isControlled ? props.activeIndex : uncontrolledIndex;

  const handleIndexChange = (nextIndex: number) => {
    if (!isControlled) {
      setUncontrolledIndex(nextIndex);
    }
    props.onIndexChange?.(nextIndex);
  };

  if (!isDesktop || !isInView || !LoadedWebGLSlider) {
    return (
      <div ref={containerRef} className={wrapperClass}>
        <SimpleSlider {...props} activeIndex={resolvedIndex} onIndexChange={handleIndexChange} />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={wrapperClass}>
      <LoadedWebGLSlider {...props} activeIndex={resolvedIndex} onIndexChange={handleIndexChange} />
    </div>
  );
}
