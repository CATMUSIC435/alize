import { describe, expect, it } from 'vitest';
import {
  calculateKeyboardScrollTarget,
  calculateScrollTargetFromPointer,
  resolveHeaderCompactState,
} from './ScrollNav';

describe('ScrollNav helpers', () => {
  describe(resolveHeaderCompactState, () => {
    it('compacts when scrolling past upper threshold', () => {
      expect(resolveHeaderCompactState({ scrollY: 80, isCompact: false })).toBeTruthy();
    });

    it('expands when scrolling back above lower threshold', () => {
      expect(resolveHeaderCompactState({ scrollY: 20, isCompact: true })).toBeFalsy();
    });

    it('holds previous state inside hysteresis band', () => {
      expect(resolveHeaderCompactState({ scrollY: 48, isCompact: false })).toBeFalsy();
      expect(resolveHeaderCompactState({ scrollY: 48, isCompact: true })).toBeTruthy();
    });
  });

  describe(calculateScrollTargetFromPointer, () => {
    it('maps midpoint of track to half of maximum scroll', () => {
      const target = calculateScrollTargetFromPointer({
        clientY: 250,
        trackTop: 100,
        trackHeight: 300,
        maxScroll: 4000,
      });
      expect(target).toBe(2000);
    });

    it('clamps pointer positions outside the track bounds', () => {
      expect(
        calculateScrollTargetFromPointer({
          clientY: 20,
          trackTop: 100,
          trackHeight: 300,
          maxScroll: 4000,
        }),
      ).toBe(0);
      expect(
        calculateScrollTargetFromPointer({
          clientY: 600,
          trackTop: 100,
          trackHeight: 300,
          maxScroll: 4000,
        }),
      ).toBe(4000);
    });

    it('returns zero when track height or max scroll is non-positive', () => {
      expect(
        calculateScrollTargetFromPointer({
          clientY: 200,
          trackTop: 100,
          trackHeight: 0,
          maxScroll: 4000,
        }),
      ).toBe(0);
    });
  });

  describe(calculateKeyboardScrollTarget, () => {
    it('advances and rewinds scroll offset for arrow keys', () => {
      expect(
        calculateKeyboardScrollTarget({
          key: 'ArrowDown',
          currentScrollY: 500,
          maxScroll: 4000,
        }),
      ).toBe(700);
      expect(
        calculateKeyboardScrollTarget({
          key: 'ArrowUp',
          currentScrollY: 500,
          maxScroll: 4000,
        }),
      ).toBe(300);
    });

    it('jumps to top and bottom for Home and End keys', () => {
      expect(
        calculateKeyboardScrollTarget({
          key: 'Home',
          currentScrollY: 1200,
          maxScroll: 4000,
        }),
      ).toBe(0);
      expect(
        calculateKeyboardScrollTarget({
          key: 'End',
          currentScrollY: 1200,
          maxScroll: 4000,
        }),
      ).toBe(4000);
    });

    it('returns null for unhandled keys', () => {
      expect(
        calculateKeyboardScrollTarget({
          key: 'Enter',
          currentScrollY: 500,
          maxScroll: 4000,
        }),
      ).toBeNull();
    });
  });
});
