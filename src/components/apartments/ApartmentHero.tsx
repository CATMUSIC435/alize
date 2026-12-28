'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';
import { WaveDivider } from '@/components/ui/WaveDivider';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';

export function ApartmentHero(props: { totalCount?: number }) {
  const t = useTranslations('Index');
  const tMenu = useTranslations('Menu');
  const tApt = useTranslations('ApartmentsPage');
  const count = props.totalCount ?? 5;
  const countDisplay = count.toString().padStart(2, '0');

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
      {/* Floral Decorative Accent - Top Right */}
      <div className="pointer-events-none absolute top-0 right-0 z-0 hidden h-[80vw] max-h-[600px] w-[80vw] max-w-[600px] translate-x-[20%] translate-y-0 rotate-y-[180deg] opacity-85 md:block">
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
            {tMenu('home')}
          </Link>
          <span className="text-[#4D9694]">/</span>
          <span className="text-[#356963]">{tMenu('apartments')}</span>
        </motion.nav>

        {/* Typographic Headline & Dynamic Count */}
        <div className="flex w-full flex-col items-start gap-3 pb-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4 md:pb-6">
          <motion.div variants={itemVariants} className="min-w-0">
            <div className="mb-4 flex items-center gap-3 sm:mb-6">
              <span className="flex h-2 w-2 shrink-0 items-center justify-center">
                <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#4D9694] opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-[#356963]" />
              </span>
              <span
                className={`text-[9.5px] font-semibold tracking-[0.14em] text-[#356963] uppercase md:text-[11px] md:tracking-[0.16em] ${lexendPeta.className}`}
              >
                ALIZÉ • {tMenu('apartments_sub')}
              </span>
              <span className="hidden h-[1px] w-12 bg-gradient-to-r from-[#4D9694] to-transparent sm:block md:w-20" />
            </div>

            <h1
              className={`text-[10vw] leading-[1.08] font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-[9vw] md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {t('apartments')}
            </h1>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex flex-row items-baseline gap-2.5 text-left sm:shrink-0 sm:flex-col sm:items-end sm:gap-0 sm:text-right"
          >
            <span
              className={`block shrink-0 text-3xl leading-[1.08] font-light tracking-tighter text-[#356963]/45 sm:text-[9vw] sm:text-[#356963]/35 md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {countDisplay}
            </span>
            <span
              className={`text-[9px] leading-snug font-semibold tracking-[0.08em] text-[#356963]/85 uppercase sm:mt-1.5 sm:tracking-[0.14em] md:text-[10px] ${lexendPeta.className}`}
            >
              {tApt('featured_count_label')}
            </span>
          </motion.div>
        </div>

        {/* Hairline Divider & Location Tag */}
        <motion.div
          variants={itemVariants}
          className="mt-4 flex flex-col items-start gap-4 border-t border-[#0D2D40]/15 pt-6 md:flex-row md:items-center md:justify-between"
        >
          <p
            className={`max-w-2xl text-[10px] leading-relaxed font-medium tracking-[0.14em] text-[#0D2D40]/75 uppercase sm:text-[11px] md:text-xs ${inter.className}`}
          >
            {t('project_subtitle')}
          </p>
          <span
            className={`text-[9px] font-medium tracking-[0.14em] text-[#356963] uppercase md:text-[10px] ${lexendPeta.className}`}
          >
            {t('between_marbella')}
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
