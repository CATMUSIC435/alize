'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';
import { WaveDivider } from '@/components/ui/WaveDivider';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';

/**
 * Hero header section for the Contact & Inquiry page.
 *
 * @returns The contact hero header section.
 */
export function ContactHero() {
  const t = useTranslations('ContactPage');
  const tIndex = useTranslations('Index');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <section className="relative w-full overflow-hidden bg-transparent pt-[16vh] pb-[4vh] md:pt-[20vh] md:pb-[6vh]">
      {/* Floral Decorative Accent - Top Right */}
      <div className="pointer-events-none absolute top-0 right-0 z-0 hidden h-[70vw] max-h-[560px] w-[70vw] max-w-[560px] translate-x-[15%] translate-y-[-10%] rotate-y-[180deg] opacity-85 md:block">
        <BougainvilleaAccent variant="01" swayDuration="8s" className="h-full w-full" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto mt-[4vh] flex w-full max-w-[1400px] flex-col justify-between px-6 md:px-12"
      >
        {/* Breadcrumb Navigation */}
        <motion.nav
          aria-label="Breadcrumb"
          variants={itemVariants}
          className={`mb-6 flex items-center gap-2 text-[9px] font-medium tracking-[0.16em] text-[#0D2D40]/60 uppercase sm:text-[10px] ${lexendPeta.className}`}
        >
          <Link href="/" className="transition-colors duration-300 hover:text-[#356963]">
            {t('breadcrumb_home')}
          </Link>
          <span className="text-[#4D9694]">/</span>
          <span className="text-[#356963]">{t('breadcrumb_contact')}</span>
        </motion.nav>

        {/* Typographic Headline */}
        <div className="pb-4 md:pb-6">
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
              {t('hero_title')}
            </h1>
          </motion.div>
        </div>

        {/* Hairline Divider & Subtitle Row */}
        <motion.div
          variants={itemVariants}
          className="mt-4 flex flex-col items-start gap-4 border-t border-[#0D2D40]/15 pt-6 md:flex-row md:items-center md:justify-between"
        >
          <p
            className={`max-w-2xl text-[10px] leading-relaxed font-medium tracking-[0.14em] text-[#0D2D40]/75 uppercase sm:text-[11px] md:text-xs ${inter.className}`}
          >
            {t('hero_subtitle')}
          </p>
          <span
            className={`text-[9px] font-medium tracking-[0.14em] text-[#356963] uppercase md:text-[10px] ${lexendPeta.className}`}
          >
            {tIndex('between_marbella')}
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
