import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  // Files to exclude from Knip analysis
  ignore: [
    'checkly.config.ts',
    'src/libs/I18n.ts',
    'src/libs/Logger.ts',
    'src/libs/seo.ts',
    'src/types/I18n.ts',
    'src/components/AioSchema.tsx',
    'src/components/DemoBadge.tsx',
    'src/components/DemoBanner.tsx',
    'src/components/Hello.tsx',
    'src/components/LocaleSwitcher.tsx',
    'src/components/Sponsors.tsx',
    'src/components/floorplans/FloorplanDownloadCta.tsx',
    'src/components/gallery/BookSlider3D.tsx',
    'src/components/gallery/BookSliderSkeleton.tsx',
    'src/components/landing/CircularLogo.tsx',
    'src/components/landing/CursorTrail.tsx',
    'src/components/landing/DottedLinesSVG.tsx',
    'translate.cjs',
    'update_translations.cjs',
  ],
  // Dependencies to ignore during analysis
  ignoreDependencies: [
    '@logtape/logtape',
    '@swc/helpers', // Avoid error in CI: "`npm ci` can only install packages when your package-json and package-lock.json or npm-shrinkwrap.json are in sync."
    '@types/three', // Used only by ignored legacy BookSlider3D.tsx
    'three', // Used only by ignored legacy BookSlider3D.tsx; homepage uses Raw WebGL
  ],
  // Binaries invoked via npx or CI workflows
  ignoreBinaries: ['dotenv', 'production', 'tsx'],
  // Include custom Playwright test file suffixes
  playwright: {
    entry: ['tests/**/*.@(integ|e2e).ts'],
  },
  compilers: {
    css: (text: string) => [...text.matchAll(/(?<=@)import[^;]+/gu)].join('\n'),
  },
  treatConfigHintsAsErrors: true,
};

export default config;
