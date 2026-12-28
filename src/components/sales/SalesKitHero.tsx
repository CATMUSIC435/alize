'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { SandRipples } from '@/components/landing/SandRipples';
import { WaveDivider } from '@/components/ui/WaveDivider';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

type SalesKitHeroProps = {
  itemCount?: number;
};

/**
 * Hero section for Sales Kit page with flowing sand ripples and aesthetic wave dividers.
 * @param props Hero properties including item count.
 * @returns The SalesKitHero component.
 */
export function SalesKitHero(props: SalesKitHeroProps) {
  const t = useTranslations('SalesKitPage');
  const count = props.itemCount ?? 6;
  const countDisplay = count < 10 ? `0${count}` : `${count}`;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const } },
  };

  return (
    <section className="relative w-full overflow-hidden bg-transparent pt-[16vh] pb-[4vh] md:pt-[20vh] md:pb-[6vh]">
      {/* Dynamic Ribbon Wave Lines */}
      <SandRipples position="left" />
      <SandRipples position="right" />

      <motion.div
        variants={containerVariants}
        initial={false}
        animate="visible"
        className="relative z-10 mx-auto mt-4 flex w-full max-w-[1400px] flex-col justify-between px-6 md:px-12"
      >
        {/* Breadcrumb Row */}
        <motion.div
          variants={itemVariants}
          className="mb-6 flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase"
        >
          <Link href="/" className="transition-colors hover:text-[#356963]">
            {t('breadcrumb_home')}
          </Link>
          <span className="text-[#356963]">/</span>
          <span className="text-[#356963]">{t('breadcrumb_sales')}</span>
        </motion.div>

        {/* Typographic Title & Item Count */}
        <div className="flex w-full flex-row items-end justify-between gap-4 pb-4 md:pb-6">
          <motion.div variants={itemVariants}>
            <div className="mb-4 flex items-center gap-3 sm:mb-6">
              <span className="flex h-2 w-2 items-center justify-center">
                <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#4D9694] opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-[#356963]" />
              </span>
              <span
                className={`text-[11px] font-bold tracking-[0.2em] text-[#356963] uppercase md:text-xs ${inter.className}`}
              >
                ALIZÉ • {t('hero_badge')}
              </span>
              <span className="h-[1px] w-12 bg-gradient-to-r from-[#4D9694] to-transparent md:w-20" />
            </div>

            <h1
              className={`text-[8.5vw] leading-[1.08] font-normal tracking-tight text-[#0D2D40] uppercase sm:text-[9vw] md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {t('hero_heading')}
            </h1>
          </motion.div>

          <motion.div variants={itemVariants}>
            <span
              className={`block shrink-0 text-[8.5vw] leading-[1.08] font-light tracking-tighter text-[#356963]/35 sm:text-[9vw] md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {countDisplay}
            </span>
          </motion.div>
        </div>

        {/* Narrative & Curated Tag */}
        <motion.div
          variants={itemVariants}
          className="mt-4 flex flex-col items-start gap-4 border-t border-[#0D2D40]/15 pt-6 md:flex-row md:items-center md:justify-between"
        >
          <p
            className={`max-w-2xl text-xs leading-relaxed text-[#0D2D40]/80 sm:text-sm ${inter.className}`}
          >
            {t('hero_description')}
          </p>
          <span
            className={`text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase ${inter.className}`}
          >
            {t('hero_curated_sub')}
          </span>
        </motion.div>

        {/* Ambient Wave Ripple Divider */}
        <motion.div variants={itemVariants} className="mt-6 md:mt-8">
          <WaveDivider />
        </motion.div>
      </motion.div>
    </section>
  );
}
