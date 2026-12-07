/**
 * Resolves the compact floating header state with hysteresis to prevent flicker near the threshold.
 * @param options Current vertical scroll offset, previous compact state, and optional thresholds.
 * @returns Next compact state for the floating header.
 */
export function resolveHeaderCompactState(options: {
  scrollY: number;
  isCompact: boolean;
  compactThreshold?: number;
  expandThreshold?: number;
}): boolean {
  const compactThreshold = options.compactThreshold ?? 64;
  const expandThreshold = options.expandThreshold ?? 32;

  if (options.scrollY > compactThreshold) {
    return true;
  }
  if (options.scrollY < expandThreshold) {
    return false;
  }
  return options.isCompact;
}

/**
 * Maps a vertical pointer position on the scroll rail track to a clamped document scroll target.
 * @param options Pointer Y coordinate, track bounds, and maximum document scroll distance.
 * @returns Target vertical scroll offset in pixels.
 */
export function calculateScrollTargetFromPointer(options: {
  clientY: number;
  trackTop: number;
  trackHeight: number;
  maxScroll: number;
}): number {
  if (options.trackHeight <= 0 || options.maxScroll <= 0) {
    return 0;
  }

  const ratio = Math.min(
    1,
    Math.max(0, (options.clientY - options.trackTop) / options.trackHeight),
  );
  return Math.round(ratio * options.maxScroll);
}

/**
 * Resolves a keyboard navigation key on the vertical scroll slider to a clamped document scroll target.
 * @param options Pressed key, current scroll offset, and maximum scroll distance.
 * @returns Target vertical scroll offset in pixels, or null if the key is unhandled.
 */
export function calculateKeyboardScrollTarget(options: {
  key: string;
  currentScrollY: number;
  maxScroll: number;
}): number | null {
  if (options.maxScroll <= 0) {
    return 0;
  }

  const smallStep = Math.max(120, Math.round(options.maxScroll * 0.05));
  const largeStep = Math.max(360, Math.round(options.maxScroll * 0.15));

  switch (options.key) {
    case 'ArrowDown': {
      return Math.min(options.maxScroll, options.currentScrollY + smallStep);
    }
    case 'PageDown': {
      return Math.min(options.maxScroll, options.currentScrollY + largeStep);
    }
    case 'ArrowUp': {
      return Math.max(0, options.currentScrollY - smallStep);
    }
    case 'PageUp': {
      return Math.max(0, options.currentScrollY - largeStep);
    }
    case 'Home': {
      return 0;
    }
    case 'End': {
      return options.maxScroll;
    }
    default: {
      return null;
    }
  }
}
