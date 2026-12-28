import localFont from 'next/font/local';

/**
 * Official Alizé Brand Guidelines Display Heading typeface: Arsenal (ALL CAPS).
 * Reflects the architectural flared strokes of the ALIZÉ wordmark with full Vietnamese support.
 */
const arsenal = localFont({
  src: [
    {
      path: '../assets/fonts/arsenal-400.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../assets/fonts/arsenal-700.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../assets/fonts/arsenal-400-italic.woff2',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../assets/fonts/arsenal-700-italic.woff2',
      weight: '700',
      style: 'italic',
    },
  ],
  display: 'swap',
  variable: '--font-arsenal',
});

/**
 * Official Alizé Brand Guidelines Display Italic typeface: Arsenal Italic.
 * Loaded lazily (`preload: false`) so italic glyphs never block critical LCP preloads.
 */
const arsenalItalic = localFont({
  src: [
    {
      path: '../assets/fonts/arsenal-400-italic.woff2',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../assets/fonts/arsenal-700-italic.woff2',
      weight: '700',
      style: 'italic',
    },
  ],
  display: 'swap',
  preload: false,
  variable: '--font-arsenal-italic',
});

/**
 * Official Alizé Brand Guidelines Subheading & Eyebrow typeface: Lexend Peta.
 * Wide architectural proportions designed for luxury section labels and subtitles.
 */
export const lexendPeta = localFont({
  src: [
    {
      path: '../assets/fonts/lexend-peta-400.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../assets/fonts/lexend-peta-500.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../assets/fonts/lexend-peta-600.woff2',
      weight: '600',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-lexend-peta',
});

/**
 * Official Alizé Brand Guidelines Body Copy typeface: Manrope.
 * Clean geometric curves echoing the flowing architecture of Alizé Residence.
 */
const manrope = localFont({
  src: [
    {
      path: '../assets/fonts/manrope-300.woff2',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../assets/fonts/manrope-400.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../assets/fonts/manrope-500.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../assets/fonts/manrope-600.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../assets/fonts/manrope-700.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-manrope',
});

/**
 * Shared decorative calligraphic script font (Corinthia, full Latin + Vietnamese glyph coverage)
 * used in below-the-fold editorial accents. Loaded lazily (`preload: false`) so it never
 * competes with critical above-the-fold fonts.
 */
export const pinyonScript = localFont({
  src: '../assets/fonts/corinthia-400.ttf',
  weight: '400',
  style: 'normal',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
});

/** Semantic aliases so every route inherits the official Alizé Brand Guidelines typography */
export const playfair = arsenal;
export const playfairItalic = arsenalItalic;
export const inter = manrope;
