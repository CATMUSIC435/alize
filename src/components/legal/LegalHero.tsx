'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { SandRipples } from '@/components/landing/SandRipples';
import { WaveDivider } from '@/components/ui/WaveDivider';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';

type LegalHeroProps = {
  documentCount?: number;
};

/**
 * Hero section for the Legal page featuring undulating sand ripples and wave dividers.
 * @param props Hero component parameters including document count.
 * @returns The LegalHero component.
 */
export function LegalHero(props: LegalHeroProps) {
  const t = useTranslations('LegalPage');
  const count = props.documentCount ?? 8;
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
      {/* Floating Wavy Line Ribbons in the Background */}
      <SandRipples position="left" />
      <SandRipples position="right" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto mt-[4vh] flex w-full max-w-[1400px] flex-col justify-between px-6 md:px-12"
      >
        {/* Breadcrumb Navigation */}
        <motion.div
          variants={itemVariants}
          className={`mb-6 flex items-center gap-2 text-[9px] font-medium tracking-[0.16em] text-[#0D2D40]/60 uppercase sm:text-[10px] ${lexendPeta.className}`}
        >
          <Link href="/" className="transition-colors duration-300 hover:text-[#356963]">
            {t('breadcrumb_home')}
          </Link>
          <span className="text-[#4D9694]">/</span>
          <span className="text-[#356963]">{t('breadcrumb_legal')}</span>
        </motion.div>

        {/* Main Typographic Headline & Count */}
        <div className="flex w-full flex-row items-end justify-between gap-4 pb-4 md:pb-6">
          <motion.div variants={itemVariants}>
            <div className="mb-4 flex items-center gap-3 sm:mb-6">
              <span className="flex h-2 w-2 items-center justify-center">
                <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#4D9694] opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-[#356963]" />
              </span>
              <span
                className={`text-[9.5px] font-semibold tracking-[0.16em] text-[#356963] uppercase md:text-[11px] ${lexendPeta.className}`}
              >
                ALIZÉ • {t('hero_badge')}
              </span>
              <span className="h-[1px] w-12 bg-gradient-to-r from-[#4D9694] to-transparent md:w-20" />
            </div>

            <h1
              className={`text-[8.5vw] leading-[1.08] font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-[9vw] md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {t('hero_heading')}
            </h1>
          </motion.div>

          <motion.div variants={itemVariants}>
            <span
              className={`block shrink-0 text-[8.5vw] leading-[1.08] font-light tracking-tighter text-[#356963]/30 sm:text-[9vw] md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {countDisplay}
            </span>
          </motion.div>
        </div>

        {/* Hairline Divider & Editorial Narrative */}
        <motion.div
          variants={itemVariants}
          className="mt-4 flex flex-col items-start gap-4 border-t border-[#0D2D40]/15 pt-6 md:flex-row md:items-center md:justify-between"
        >
          <p
            className={`max-w-2xl text-[10px] leading-relaxed font-medium tracking-[0.14em] text-[#0D2D40]/75 uppercase sm:text-[11px] md:text-xs ${inter.className}`}
          >
            {t('hero_description')}
          </p>
          <span
            className={`text-[9px] font-medium tracking-[0.14em] text-[#356963] uppercase md:text-[10px] ${lexendPeta.className}`}
          >
            {t('hero_curated_sub')}
          </span>
        </motion.div>

        {/* Ambient Chill-Beach Wave Line Divider */}
        <motion.div variants={itemVariants} className="mt-6 md:mt-8">
          <WaveDivider />
        </motion.div>
      </motion.div>
    </section>
  );
}
