'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { AlizeSkyVoidMark } from '@/components/ui/AlizeBrandMotifs';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, pinyonScript, playfair } from '@/utils/Fonts';
import { CircleButton } from './CircleButton';
import type { ConnectivityMilestone } from './ConnectivityMapSection';
import { ConnectivityMapSection } from './ConnectivityMapSection';
import { FlowerOverlay } from './FlowerOverlay';
import { ALIZE_EASE, RevealHeading, RevealLabel, RevealParagraph } from './RevealText';

const cursive = pinyonScript;

export function FourthSection() {
  const tRaw = useTranslations('Index');
  const tAlt = useTranslations('MediaAlt');
  const locale = useLocale();
  const isCjk = locale === 'zh';
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));

  // Ref for parallax image
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imageContainerRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);

  const goldenMileLines = isCjk
    ? [
        { text: `${t('new_text')}${t('golden_text')}`, offsetClass: '' },
        { text: t('mile_text'), offsetClass: 'lg:ml-[0.65em]' },
      ].filter((line) => line.text.trim().length > 0)
    : [
        { text: t('new_text'), offsetClass: '' },
        { text: t('golden_text'), offsetClass: 'lg:ml-[0.85em]' },
        { text: t('mile_text'), offsetClass: '' },
      ].filter((line) => line.text.trim().length > 0);

  const connectivityMilestones: ConnectivityMilestone[] = [
    {
      id: 'love-bridge',
      label: t('timeline_love_bridge'),
      time: t('timeline_love_bridge_time'),
      description: t('timeline_love_bridge_desc'),
      x: 368,
      y: 214,
      cx: 392,
      cy: 204,
    },
    {
      id: 'admin-center',
      label: t('timeline_admin_center'),
      time: t('timeline_admin_center_time'),
      description: t('timeline_admin_center_desc'),
      x: 342,
      y: 176,
      cx: 382,
      cy: 184,
    },
    {
      id: 'cham-museum',
      label: t('timeline_cham_museum'),
      time: t('timeline_cham_museum_time'),
      description: t('timeline_cham_museum_desc'),
      x: 350,
      y: 256,
      cx: 386,
      cy: 250,
    },
    {
      id: 'marble-mountains',
      label: t('timeline_marble_mountains'),
      time: t('timeline_marble_mountains_time'),
      description: t('timeline_marble_mountains_desc'),
      x: 446,
      y: 332,
      cx: 440,
      cy: 278,
    },
    {
      id: 'son-tra',
      label: t('timeline_son_tra'),
      time: t('timeline_son_tra_time'),
      description: t('timeline_son_tra_desc'),
      x: 492,
      y: 112,
      cx: 472,
      cy: 162,
    },
    {
      id: 'hoi-an',
      label: t('timeline_hoi_an'),
      time: t('timeline_hoi_an_time'),
      description: t('timeline_hoi_an_desc'),
      x: 486,
      y: 432,
      cx: 470,
      cy: 336,
    },
    {
      id: 'ba-na-hills',
      label: t('timeline_ba_na'),
      time: t('timeline_ba_na_time'),
      description: t('timeline_ba_na_desc'),
      x: 132,
      y: 172,
      cx: 274,
      cy: 178,
    },
    {
      id: 'my-son',
      label: t('timeline_my_son'),
      time: t('timeline_my_son_time'),
      description: t('timeline_my_son_desc'),
      x: 188,
      y: 468,
      cx: 312,
      cy: 392,
    },
  ];

  return (
    <section
      data-nav-theme="dark"
      className="bg-textured-sand relative z-20 w-full overflow-hidden"
    >
      {/* Background Coastal Accents */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <FlowerOverlay />
      </div>

      {/*
        BLOCK 1: The Concept
      */}
      <div className="relative flex min-h-[76vh] w-full flex-col items-center justify-center px-4 py-20 md:py-28">
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center">
          <RevealLabel
            text={t('the_concept')}
            className={`mb-8 text-[9.5px] font-semibold tracking-[0.16em] text-[#0D2D40] uppercase md:text-[11px] ${lexendPeta.className}`}
          />

          <RevealHeading
            as="h2"
            text={t('concept_title')}
            className={`max-w-[980px] text-center font-normal text-[#0D2D40] uppercase ${
              isCjk
                ? 'text-[28px] leading-[1.3] tracking-[0.06em] sm:text-[36px] lg:text-[48px]'
                : 'text-[24px] leading-[1.26] tracking-[0.01em] sm:text-[32px] md:text-[3.8vw] md:leading-[1.12] lg:text-[52px]'
            } ${playfair.className}`}
          />

          <RevealParagraph
            text={t('concept_desc')}
            delay={0.22}
            className={`mt-8 max-w-[660px] px-4 text-center text-sm leading-[1.85] font-light text-[#0D2D40]/82 sm:text-base sm:leading-[1.9] md:mt-10 md:text-[17px] md:leading-[1.95] ${inter.className}`}
          />

          <div className="mt-12 md:mt-16">
            <AlizeSkyVoidMark tone="deepBlue" size={44} />
          </div>
        </div>
      </div>

      {/*
        BLOCK 2: New Golden Mile & Editorial 12-Column Swiss Grid
      */}
      <div className="relative z-10 w-full py-12 md:py-24">
        <div className="mx-auto grid w-full max-w-[1380px] grid-cols-1 items-center gap-10 px-5 sm:px-8 md:pr-10 md:pl-24 lg:grid-cols-12 lg:gap-12">
          {/* Left 6 Cols: Tight Locale-Tuned Typography + Editorial Copy + Tiered CTAs */}
          <div className="flex w-full flex-col items-start lg:col-span-6">
            <div className="mb-5 flex items-center gap-3 md:mb-7">
              <span className="h-px w-8 bg-[#356963]" aria-hidden="true" />
              <RevealLabel
                text={t('spain')}
                align="left"
                className={`text-[10px] font-semibold tracking-[0.18em] text-[#356963] uppercase md:text-[11px] ${lexendPeta.className}`}
              />
            </div>

            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.1, delayChildren: 0.06 },
                },
              }}
              className={`flex flex-col items-start text-left font-normal text-[#0D2D40] uppercase ${
                isCjk
                  ? 'text-[11vw] leading-[1.12] tracking-[0.05em] sm:text-[8.5vw] lg:text-[5.2vw] xl:text-[74px]'
                  : 'text-[10.5vw] leading-[1.02] tracking-[0.01em] sm:text-[8.5vw] md:text-[7.2vw] lg:text-[5.6vw] lg:leading-[0.98] xl:text-[84px]'
              } ${playfair.className}`}
            >
              {goldenMileLines.map((line, idx) => (
                <span
                  key={idx}
                  className={`-my-[0.1em] block overflow-hidden py-[0.1em] ${line.offsetClass}`}
                >
                  <motion.span
                    variants={{
                      hidden: { opacity: 0, y: '108%' },
                      visible: {
                        opacity: 1,
                        y: '0%',
                        transition: { duration: 0.85, ease: ALIZE_EASE },
                      },
                    }}
                    className="block will-change-transform"
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </motion.h2>

            {/* Tight Editorial Sub-block directly anchored under headline */}
            <div className="mt-8 w-full max-w-[520px] border-t border-[#0D2D40]/15 pt-7 md:mt-10 md:pt-8">
              <RevealHeading
                as="h3"
                align="left"
                text={t('between_marbella')}
                delay={0.12}
                className={`mb-3.5 text-lg tracking-[0.03em] text-[#0D2D40] uppercase md:mb-4 md:text-2xl ${playfair.className}`}
              />
              <RevealParagraph
                text={t('between_marbella_desc')}
                delay={0.22}
                className={`text-[13.5px] leading-[1.8] font-light text-[#0D2D40]/82 md:text-[15px] ${inter.className}`}
              />
            </div>

            {/* Clear CTA Hierarchy: Primary Magnetic Filled Circle + Secondary Editorial Text Link */}
            <div className="mt-9 flex flex-wrap items-center gap-6 md:mt-11 md:gap-8">
              <CircleButton
                text={t('view_available')}
                href="/apartments"
                variant="primary"
                size="md"
                className="pointer-events-auto"
              />
              <Link
                href="/floorplans"
                className={`group inline-flex items-center gap-3 border-b border-[#0D2D40]/35 pb-2 text-[10px] font-semibold tracking-[0.15em] text-[#0D2D40] uppercase transition-colors duration-300 hover:border-[#356963] hover:text-[#356963] ${lexendPeta.className}`}
              >
                <span>{t('explore_floorplans')}</span>
                <svg
                  width="18"
                  height="8"
                  viewBox="0 0 28 10"
                  fill="none"
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1.5"
                >
                  <path
                    d="M23 1L27 5L23 9M27 5H1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right 6 Cols: Sunlit Architectural Parallax Frame */}
          <div className="flex w-full justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-[620px]">
              <div
                ref={imageContainerRef}
                className="relative h-[50vh] w-full overflow-hidden bg-[#B2D4CD]/25 shadow-[0_28px_64px_rgba(13,45,64,0.12)] sm:h-[58vh] lg:h-[74vh]"
              >
                <motion.div
                  style={{ y: imageY }}
                  className="absolute inset-0 -top-[12%] -bottom-[12%] h-[124%] w-full will-change-transform"
                >
                  <Image
                    src={media.fourthParallaxImage}
                    alt={tAlt('ocean_balcony')}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 48vw"
                  />
                </motion.div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[9px] font-medium tracking-[0.14em] text-[#0D2D40]/60 uppercase">
                <span className={lexendPeta.className}>{t('coordinates_badge')}</span>
                <span className={inter.className}>VO NGUYEN GIAP BLVD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/*
        BLOCK 3: Interactive Da Nang – Hoi An Coastal Connectivity Map
      */}
      <div className="relative z-10 w-full py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 md:pr-10 md:pl-24">
          {/* Section Title */}
          <div className="mb-10 flex flex-col items-center justify-center text-center md:mb-14">
            <RevealHeading
              as="h2"
              text={t('the_coast_wanted')}
              className={`text-center leading-tight tracking-[0.01em] text-[#0D2D40] uppercase ${
                isCjk
                  ? 'text-[7.5vw] sm:text-[5vw] lg:text-[52px]'
                  : 'text-[7vw] sm:text-[5vw] lg:text-[60px]'
              } ${playfair.className}`}
            />
            {Boolean(t('yours')) &&
              !t('the_coast_wanted')
                .trim()
                .toLocaleLowerCase()
                .endsWith(t('yours').trim().toLocaleLowerCase()) && (
                <motion.span
                  initial={{ opacity: 0, y: 20, rotate: -4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: -2 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, delay: 0.18, ease: ALIZE_EASE }}
                  className={`mt-2 block leading-[1.15] tracking-normal text-[#0D2D40]/90 will-change-transform md:mt-1 ${
                    isCjk
                      ? 'text-2xl tracking-[0.14em] md:text-3xl'
                      : `text-[13vw] lowercase md:text-[7vw] lg:text-[92px] ${cursive.className}`
                  }`}
                >
                  {t('yours')}
                </motion.span>
              )}
            <RevealParagraph
              text={t('this_year')}
              delay={0.24}
              className={`mt-4 max-w-[680px] text-center text-sm font-light tracking-wide text-[#0D2D40]/80 sm:text-base md:mt-5 md:text-[17px] ${inter.className}`}
            />
          </div>

          <ConnectivityMapSection
            badge={t('map_badge')}
            hint={t('map_hint')}
            originLabel={t('map_origin_label')}
            originSub={t('map_origin_sub')}
            routeFromLabel={t('map_route_from')}
            milestones={connectivityMilestones}
          />
        </div>
      </div>
    </section>
  );
}
