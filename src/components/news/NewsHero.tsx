'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { WaveDivider } from '@/components/ui/WaveDivider';
import type { NewsArticle } from '@/data/news';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

export function NewsHero(props: { totalArticles?: number; featuredArticle?: NewsArticle }) {
  const t = useTranslations('Index');
  const tNews = useTranslations('NewsPage');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 80 },
    visible: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] as const } },
  };

  const countDisplay = (props.totalArticles ?? 4).toString().padStart(2, '0');

  return (
    <section className="relative w-full overflow-hidden bg-transparent pt-[16vh] pb-[6vh] md:pt-[20vh] md:pb-[8vh]">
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
            {tNews('breadcrumb_home')}
          </Link>
          <span className="text-[#4D9694]">/</span>
          <span className="text-[#356963]">{tNews('breadcrumb_journal')}</span>
        </motion.nav>

        {/* Main Hero Row: Title & Count */}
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
                ALIZÉ • {tNews('editorial_journal')}
              </span>
              <span className="h-[1px] w-12 bg-gradient-to-r from-[#4D9694] to-transparent md:w-20" />
            </div>

            <h1
              className={`text-[8.5vw] leading-[1.08] font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-[9vw] md:text-[85px] lg:text-[100px] xl:text-[115px] ${playfair.className}`}
            >
              {t('news')}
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

        {/* Hairline Divider & Subtitle */}
        <motion.div
          variants={itemVariants}
          className="mt-4 flex flex-col items-start gap-4 border-t border-[#0D2D40]/15 pt-6 md:flex-row md:items-center md:justify-between"
        >
          <p
            className={`max-w-2xl text-[10px] leading-relaxed font-medium tracking-[0.14em] text-[#0D2D40]/75 uppercase sm:text-[11px] md:text-xs ${inter.className}`}
          >
            {tNews('journal_subtitle')}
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

        {/* FEATURED MAIN ARTICLE CARD */}
        {props.featuredArticle && (
          <motion.div variants={itemVariants} className="mt-10 w-full md:mt-14">
            <Link
              href={`/news/${props.featuredArticle.slug}`}
              className="shadow-era-hover group relative block w-full cursor-pointer transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 active:scale-[0.99]"
            >
              {/* Dual-layer chamfered container */}
              <div
                className="relative bg-[#0D2D40]/14 p-[1px] transition-colors duration-500 group-hover:bg-[#4D9694]/60"
                style={{ clipPath: clipPathPolygon }}
              >
                <div
                  className="relative flex flex-col items-center justify-between gap-8 bg-[#F8F5EE] p-6 transition-colors duration-500 group-hover:bg-[#FFFFFF] sm:p-8 lg:flex-row lg:gap-12 lg:p-12"
                  style={{ clipPath: clipPathPolygon }}
                >
                  {/* Left: Cover Image (58%) */}
                  <div className="relative w-full overflow-hidden lg:w-[58%]">
                    <div
                      className="relative aspect-[16/10] w-full overflow-hidden"
                      style={{ clipPath: clipPathPolygon }}
                    >
                      <Image
                        src={props.featuredArticle.coverImage}
                        alt={props.featuredArticle.title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                        unoptimized
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2D40]/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-35" />

                      {/* Mist Breeze FEATURED Badge */}
                      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[#B2D4CD]/45 bg-[#0D2D40]/90 px-3.5 py-1.5 backdrop-blur-md">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B2D4CD]" />
                        <span
                          className={`text-[8.5px] font-medium tracking-[0.14em] text-[#B2D4CD] uppercase md:text-[9.5px] ${lexendPeta.className}`}
                        >
                          {tNews('featured_story')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Editorial Details (42%) */}
                  <div className="flex w-full flex-col justify-between py-2 lg:w-[42%]">
                    <div>
                      {/* Meta Pill */}
                      <div className="mb-4 flex flex-wrap items-center gap-2.5 text-[10px] font-bold tracking-[0.18em] uppercase md:text-[11px]">
                        <span className={`text-[#356963] ${inter.className}`}>
                          {props.featuredArticle.categoryLabel}
                        </span>
                        <span className="h-1 w-1 rounded-full bg-[#0D2D40]/30" />
                        <span className={`text-[#0D2D40]/60 ${inter.className}`}>
                          {props.featuredArticle.date}
                        </span>
                        <span className="h-1 w-1 rounded-full bg-[#0D2D40]/30" />
                        <span className={`text-[#0D2D40]/60 ${inter.className}`}>
                          {props.featuredArticle.readTime}
                        </span>
                      </div>

                      {/* Article Headline */}
                      <h2
                        className={`mb-4 text-xl leading-[1.2] font-normal tracking-[0.02em] text-[#0D2D40] uppercase transition-colors duration-300 group-hover:text-[#356963] sm:text-2xl lg:text-[28px] xl:text-[34px] ${playfair.className}`}
                      >
                        {props.featuredArticle.title}
                      </h2>

                      {/* Excerpt */}
                      <p
                        className={`mb-8 line-clamp-3 text-xs leading-relaxed text-[#0D2D40]/75 sm:text-sm md:text-base ${inter.className}`}
                      >
                        {props.featuredArticle.excerpt}
                      </p>
                    </div>

                    {/* Bottom Row: Author & Action Button */}
                    <div className="flex flex-col justify-between gap-4 border-t border-[#0D2D40]/10 pt-6 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#4D9694]/50">
                          <Image
                            src={props.featuredArticle.author.avatar}
                            alt={props.featuredArticle.author.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div>
                          <h4
                            className={`text-[10px] font-bold tracking-[0.15em] text-[#0D2D40] uppercase md:text-xs ${inter.className}`}
                          >
                            {props.featuredArticle.author.name}
                          </h4>
                          <p className={`text-[9px] text-[#0D2D40]/60 ${inter.className}`}>
                            {props.featuredArticle.author.role}
                          </p>
                        </div>
                      </div>

                      {/* Chamfered CTA Button with curved sweep */}
                      <div
                        className={`relative flex items-center gap-2 overflow-hidden border border-[#0D2D40] bg-[#0D2D40] px-5 py-2.5 text-[10px] font-bold tracking-[0.18em] text-[#F0EBE1] uppercase transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-[#356963] group-hover:bg-[#356963] md:text-xs ${inter.className}`}
                        style={{ clipPath: dropdownClip }}
                      >
                        <span>{tNews('read_story')}</span>
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                        >
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
