import { Inter, Pinyon_Script, Playfair_Display } from 'next/font/google';

/**
 * Shared Playfair Display serif font configuration across the application.
 * Centralized to avoid duplicate font chunks, redundant preloads, and browser warnings.
 */
export const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-playfair',
});

/**
 * Shared Playfair Display Italic serif font configuration.
 * Loaded on demand (`preload: false`) so italic glyphs never block initial LCP preloads.
 */
export const playfairItalic = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--font-playfair-italic',
});

/**
 * Shared Inter sans-serif font configuration across the application.
 * Centralized to avoid duplicate font chunks, redundant preloads, and browser warnings.
 */
export const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-inter',
});

/**
 * Shared decorative Pinyon Script cursive font used in below-the-fold editorial accents.
 * Loaded lazily (`preload: false`) so it never competes with critical above-the-fold fonts.
 */
export const pinyonScript = Pinyon_Script({
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
  preload: false,
});
