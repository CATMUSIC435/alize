'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { AlizeSkyVoidMark } from '@/components/ui/AlizeBrandMotifs';
import { inter, lexendPeta, pinyonScript, playfair } from '@/utils/Fonts';
import { CircleButton } from './CircleButton';
import { FlowerOverlay } from './FlowerOverlay';
import { ALIZE_EASE, RevealHeading, RevealLabel, RevealParagraph } from './RevealText';

const cursive = pinyonScript;

// Helper component for vertical timeline points
function VerticalTimelinePoint(props: {
  label: string;
  time: string;
  description: string;
  align?: 'left' | 'right';
  top: string;
}) {
  const isLeft = props.align === 'left';

  return (
    <div
      className={`absolute flex w-full items-center justify-between md:justify-center ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}
      style={{ top: props.top, transform: 'translateY(-50%)' }}
    >
      {/* Spacer for one side on desktop */}
      <div className="hidden w-1/2 md:block" />

      {/* The Dot on the central timeline */}
      <div className="absolute top-1/2 left-[15px] z-20 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#F0EBE1] ring-1 ring-[#0D2D40] md:left-1/2">
        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: ALIZE_EASE }}
          className="h-2 w-2 rounded-full bg-[#0D2D40] md:h-2.5 md:w-2.5"
        />
      </div>

      {/* The Content Card */}
      <motion.div
        initial={{ opacity: 0, x: isLeft ? -28 : 28 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.78, ease: ALIZE_EASE }}
        className={`flex w-[calc(100%-40px)] md:w-[45%] ${isLeft ? 'md:justify-end md:pr-12' : 'md:justify-start md:pl-12'} ml-10 md:ml-0`}
      >
        <div className="shadow-era-hover relative flex min-h-[160px] w-full max-w-[340px] flex-col justify-between bg-[#F8F5EE] p-5 transition-all duration-700 hover:-translate-y-1 hover:bg-white md:min-h-[200px] md:max-w-[420px] md:p-8">
          {/* Inner Decorative Chamfered Border */}
          <div
            className="pointer-events-none absolute inset-2 bg-[#0D2D40]/16"
            style={{
              clipPath:
                'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)',
            }}
          >
            <div
              className="absolute inset-[1px] bg-[#F8F5EE]"
              style={{
                clipPath:
                  'polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px)',
              }}
            ></div>
          </div>

          {/* Content */}
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <h3
                className={`text-xl leading-snug tracking-[0.02em] text-[#0D2D40] uppercase md:text-2xl ${playfair.className}`}
              >
                {props.label}
              </h3>
              <p
                className={`mt-1.5 text-[9px] font-medium tracking-[0.12em] text-[#0D2D40]/55 uppercase md:mt-2 md:text-[10px] ${lexendPeta.className}`}
              >
                {props.time}
              </p>
            </div>
            <p
              className={`mt-4 text-[12px] leading-[1.65] font-light text-[#0D2D40]/80 normal-case md:mt-6 md:text-[14px] ${inter.className}`}
            >
              {props.description}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function FourthSection() {
  const tRaw = useTranslations('Index');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));

  // Ref for parallax image
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imageContainerRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-15%', '15%']);

  const timelineItems = [
    {
      top: '0%',
      align: 'left' as const,
      label: t('timeline_love_bridge'),
      time: t('timeline_love_bridge_time'),
      description: t('timeline_love_bridge_desc'),
    },
    {
      top: '16.67%',
      align: 'right' as const,
      label: t('timeline_admin_center'),
      time: t('timeline_admin_center_time'),
      description: t('timeline_admin_center_desc'),
    },
    {
      top: '33.33%',
      align: 'left' as const,
      label: t('timeline_cham_museum'),
      time: t('timeline_cham_museum_time'),
      description: t('timeline_cham_museum_desc'),
    },
    {
      top: '50%',
      align: 'right' as const,
      label: t('timeline_marble_mountains'),
      time: t('timeline_marble_mountains_time'),
      description: t('timeline_marble_mountains_desc'),
    },
    {
      top: '66.67%',
      align: 'left' as const,
      label: t('timeline_son_tra'),
      time: t('timeline_son_tra_time'),
      description: t('timeline_son_tra_desc'),
    },
    {
      top: '83.33%',
      align: 'right' as const,
      label: t('timeline_hoi_an'),
      time: t('timeline_hoi_an_time'),
      description: t('timeline_hoi_an_desc'),
    },
    {
      top: '100%',
      align: 'left' as const,
      label: t('timeline_my_son'),
      time: t('timeline_my_son_time'),
      description: t('timeline_my_son_desc'),
    },
  ];

  return (
    <section
      data-nav-theme="dark"
      className="bg-textured-sand relative z-20 w-full overflow-hidden"
    >
      {/* Background Flowers spanning the whole section */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <FlowerOverlay />
      </div>

      {/*
        BLOCK 1: The Concept 
      */}
      <div className="relative flex min-h-[82vh] w-full flex-col items-center justify-center px-4 py-20 md:py-28">
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center">
          <RevealLabel
            text={t('the_concept')}
            className={`mb-10 text-[9.5px] font-semibold tracking-[0.16em] text-[#0D2D40] uppercase md:text-[11px] ${lexendPeta.className}`}
          />

          <RevealHeading
            as="h2"
            text={t('concept_title')}
            className={`max-w-[1120px] text-center text-[24px] leading-[1.32] tracking-[0.02em] text-[#0D2D40] uppercase sm:text-[30px] md:text-[3.8vw] md:leading-[1.12] lg:text-[52px] ${playfair.className}`}
          />

          <RevealParagraph
            text={t('concept_desc')}
            delay={0.22}
            className={`mt-9 max-w-[680px] px-4 text-center text-sm leading-[1.85] font-light text-[#0D2D40]/82 sm:text-base sm:leading-[1.9] md:mt-12 md:text-[17px] md:leading-[1.95] ${inter.className}`}
          />

          <div className="mt-14 md:mt-18">
            <AlizeSkyVoidMark tone="deepBlue" size={44} />
          </div>
        </div>
      </div>

      {/*
        BLOCK 2: New Golden Mile & Image 
      */}
      <div className="relative w-full py-10 md:py-24">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-12 px-5 sm:px-8 md:pr-10 md:pl-24 lg:flex-row">
          {/* Left Text */}
          <div className="flex w-full flex-col items-start pt-4 lg:w-1/2 lg:pt-0">
            <RevealLabel
              text={t('spain')}
              align="left"
              className={`mb-4 text-[10px] font-semibold tracking-[0.18em] text-[#0D2D40] uppercase md:mb-7 md:text-[11.5px] ${lexendPeta.className}`}
            />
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
              className={`flex flex-col items-start text-left text-[11vw] leading-[1.04] font-normal tracking-[0.01em] text-[#0D2D40] uppercase sm:text-[9vw] md:text-[8vw] lg:text-[6.6vw] lg:leading-[0.96] xl:text-[96px] ${playfair.className}`}
            >
              {[
                { text: t('new_text'), offsetClass: '' },
                { text: t('golden_text'), offsetClass: 'lg:ml-[1.15em]' },
                { text: t('mile_text'), offsetClass: '' },
              ].map((line, idx) => (
                <span
                  key={idx}
                  className={`-my-[0.12em] block overflow-hidden py-[0.12em] ${line.offsetClass}`}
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

            <div className="mt-10 max-w-[420px] md:mt-20">
              <RevealHeading
                as="h3"
                align="left"
                text={t('between_marbella')}
                delay={0.12}
                className={`mb-4 text-xl tracking-[0.02em] text-[#0D2D40] uppercase md:mb-5 md:text-3xl ${playfair.className}`}
              />
              <RevealParagraph
                text={t('between_marbella_desc')}
                delay={0.22}
                className={`text-[13px] leading-relaxed font-light text-[#0D2D40]/85 md:text-[15px] ${inter.className}`}
              />
            </div>

            <div className="mt-10 md:mt-14">
              <CircleButton
                text={t('view_available')}
                href="/apartments"
                variant="dark"
                className="pointer-events-auto"
              />
            </div>
          </div>

          {/* Right Image */}
          <div className="flex w-full justify-center lg:w-1/2 lg:justify-end">
            <div
              ref={imageContainerRef}
              className="relative h-[52vh] w-full max-w-[600px] overflow-hidden bg-[#B2D4CD]/25 sm:h-[60vh] lg:h-[78vh]"
            >
              <motion.div
                style={{ y: imageY }}
                className="absolute inset-0 -top-[15%] -bottom-[15%] h-[130%] w-full will-change-transform"
              >
                <Image
                  src={media.fourthParallaxImage}
                  alt="Không gian ban công hướng biển Mỹ Khê tại Alizé Residence Đà Nẵng"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/*
        BLOCK 3: Vertical Timeline 
      */}
      <div className="relative w-full py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-8">
          {/* Timeline Title */}
          <div className="mb-16 flex flex-col items-center justify-center text-center md:mb-28">
            <RevealHeading
              as="h2"
              text={t('the_coast_wanted')}
              className={`text-center text-[7vw] leading-tight tracking-[0.02em] text-[#0D2D40] uppercase sm:text-[5vw] lg:text-[64px] ${playfair.className}`}
            />
            {Boolean(t('yours')) && (
              <motion.span
                initial={{ opacity: 0, y: 20, rotate: -5 }}
                whileInView={{ opacity: 1, y: 0, rotate: -3 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.18, ease: ALIZE_EASE }}
                className={`mt-4 block text-[12vw] leading-none tracking-normal text-[#0D2D40]/90 lowercase will-change-transform md:mt-2 md:text-[7vw] lg:text-[90px] ${cursive.className}`}
              >
                {t('yours')}
              </motion.span>
            )}
            <RevealParagraph
              text={t('this_year')}
              delay={0.24}
              className={`mt-4 max-w-[680px] text-center text-sm font-light tracking-wide text-[#0D2D40]/80 sm:text-base md:mt-6 md:text-[17px] md:tracking-wider ${inter.className}`}
            />
          </div>

          {/* Timeline Container */}
          <div className="relative mt-20 mb-14 h-[1760px] w-full sm:h-[1860px] md:mb-20 md:h-[2120px]">
            {/* The Wavy Double SVG Line inspired by Alizé coastal contours */}
            <div className="absolute top-0 bottom-0 left-[15px] z-0 w-[40px] -translate-x-1/2 md:left-1/2 md:w-[280px]">
              <svg
                className="absolute inset-0 h-full w-full overflow-visible"
                preserveAspectRatio="none"
                viewBox="0 0 100 1200"
              >
                <motion.path
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, margin: '0px' }}
                  transition={{ duration: 2.6, delay: 0.15, ease: 'easeInOut' }}
                  d="M 55 0 C 125 70 125 130 55 200 C -15 270 -15 330 55 400 C 125 470 125 530 55 600 C -15 670 -15 730 55 800 C 125 870 125 930 55 1000 C -15 1070 -15 1130 55 1200"
                  fill="none"
                  stroke="#B2D4CD"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <motion.path
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, margin: '0px' }}
                  transition={{ duration: 2.4, ease: 'easeInOut' }}
                  d="M 50 0 C 120 70 120 130 50 200 C -20 270 -20 330 50 400 C 120 470 120 530 50 600 C -20 670 -20 730 50 800 C 120 870 120 930 50 1000 C -20 1070 -20 1130 50 1200"
                  fill="none"
                  stroke="#0D2D40"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Timeline Points */}
            <div className="absolute inset-0 z-10 w-full">
              {timelineItems.map((item, index) => (
                <VerticalTimelinePoint
                  key={index}
                  top={item.top}
                  align={item.align}
                  label={item.label}
                  time={item.time}
                  description={item.description}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
