import { Arsenal, Lexend_Peta, Manrope, Pinyon_Script } from 'next/font/google';

/**
 * Official Alizé Brand Guidelines Display Heading typeface: Arsenal (ALL CAPS).
 * Reflects the architectural flared strokes of the ALIZÉ wordmark with full Vietnamese support.
 */
const arsenal = Arsenal({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-arsenal',
});

/**
 * Official Alizé Brand Guidelines Display Italic typeface: Arsenal Italic.
 * Loaded lazily (`preload: false`) so italic glyphs never block critical LCP preloads.
 */
const arsenalItalic = Arsenal({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '700'],
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--font-arsenal-italic',
});

/**
 * Official Alizé Brand Guidelines Subheading & Eyebrow typeface: Lexend Peta.
 * Wide architectural proportions designed for luxury section labels and subtitles.
 */
export const lexendPeta = Lexend_Peta({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-lexend-peta',
});

/**
 * Official Alizé Brand Guidelines Body Copy typeface: Manrope.
 * Clean geometric curves echoing the flowing architecture of Alizé Residence.
 */
const manrope = Manrope({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-manrope',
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

/** Semantic aliases so every route inherits the official Alizé Brand Guidelines typography */
export const playfair = arsenal;
export const playfairItalic = arsenalItalic;
export const inter = manrope;
