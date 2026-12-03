'use client';

import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useEffect } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { useUIStore } from '@/store/useUIStore';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { LazyWebGLSlider } from './LazyWebGLSlider';
import { RevealHeading, RevealLabel, RevealLine, RevealParagraph } from './RevealText';
import { SandRipples } from './SandRipples';

export function SecondSection() {
  const tRaw = useTranslations('Index');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const sectionRef = useRef<HTMLElement>(null);

  const setActiveSection = useUIStore((state) => state.setActiveSection);
  const isInView = useInView(sectionRef, { amount: 0.5 });

  useEffect(() => {
    if (isInView) {
      setActiveSection('second');
    }
  }, [isInView, setActiveSection]);

  // Track scroll progress of this specific section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start start'],
  });

  // Push the content up slightly for a parallax feel on desktop using direct array transform
  const contentY = useTransform(scrollYProgress, [0, 1], [40, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative z-40 mt-0 flex min-h-screen w-full flex-col bg-transparent lg:min-h-[140vh]"
    >
      <motion.div
        className="relative z-10 mx-auto flex w-full flex-col items-center"
        style={{ y: contentY, willChange: 'transform' }}
      >
        {/* Unified SVG Curve and Text - Perfect Semi-Circle (Official Alizé Mist Breeze #B2D4CD) */}
        <svg
          viewBox="0 0 1920 960"
          className="-mb-[1px] block h-auto w-full"
          preserveAspectRatio="xMidYMax meet"
          overflow="visible"
        >
          <defs>
            {/* Path specifically for text, without the Z closing line, so 50% is perfectly at the top arc */}
            <path id="curve-text-path" d="M 0,960 A 960,960 0 0,1 1920,960" />
          </defs>

          {/* Alizé Mist Breeze background curve (PANTONE 573 UP #B2D4CD) */}
          <path d="M 0,960 A 960,960 0 0,1 1920,960 Z" fill="#B2D4CD" />

          {/* Text following the curve in official Arsenal ALL CAPS */}
          <text
            className={`fill-[#0D2D40] uppercase ${playfair.className} text-[54px] sm:text-[60px] md:text-[66px]`}
            style={{ letterSpacing: '0.16em' }}
          >
            <textPath href="#curve-text-path" startOffset="50%" textAnchor="middle">
              <tspan dy="122">{t('three_reasons')}</tspan>
            </textPath>
          </text>
        </svg>
        {/* Project Map Background */}
        {/* Solid Alizé Mist Breeze background matching the rising arch seamlessly */}
        <div
          data-nav-theme="dark"
          className="relative flex w-full flex-col items-center bg-[#B2D4CD] px-4 pt-0 pb-20 md:px-16 md:pb-36"
        >
          <SandRipples position="left" />
          <SandRipples position="right" />
          <div className="relative h-[30vh] w-full md:h-[46vh]">
            <div className="pointer-events-none relative z-10 aspect-[2560/1440] w-full max-w-[1600px] overflow-visible md:-mt-[25vw]">
              <Image
                src="/map.png"
                alt="Bản đồ vị trí Alizé Residence trên đường Võ Nguyên Giáp, bãi biển Mỹ Khê, Đà Nẵng"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 100vw, 1200px"
                className="object-contain object-top"
              />
            </div>
          </div>
          {/* Wrapper to pull content UP into the empty Mist Breeze space of the SVG semi-circle */}
          <div className="relative z-20 flex w-full flex-col items-center">
            {/* Center Logo & Vertical Line */}
            <div className="mb-20 flex flex-col items-center md:mb-36">
              <div className="mb-6 flex justify-center md:mb-8">
                <Image
                  src="/logo-alize.png"
                  alt="Alizé Logo"
                  width={140}
                  height={168}
                  style={{ width: 'auto' }}
                  className="h-20 max-h-20 w-auto object-contain md:h-28 md:max-h-28"
                />
              </div>

              <div
                className={`flex items-center gap-4 text-[10px] font-medium tracking-[0.14em] text-[#0D2D40] uppercase md:gap-6 md:text-[11px] ${lexendPeta.className}`}
              >
                <RevealLabel text={`${t('costa')} — ${t('del_sol')}`} />
              </div>

              {/* Animated Vertical Line */}
              <RevealLine
                direction="vertical"
                className="my-10 h-20 w-[1px] bg-[#0D2D40]/30 md:my-8 md:h-28 lg:h-40"
              />

              <RevealParagraph
                text={t('trade_wind_story')}
                className={`max-w-[680px] px-4 text-center text-sm leading-[1.85] font-light tracking-wide text-[#0D2D40]/85 sm:text-base sm:leading-[1.9] md:text-[17px] md:leading-[1.95] ${inter.className}`}
              />
            </div>

            {/* Real Life Location */}
            <div className="flex w-full flex-col items-center">
              <RevealHeading
                as="h2"
                text={t('real_life_location')}
                className={`mb-12 max-w-[1120px] px-6 text-center text-2xl leading-[1.35] font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl sm:leading-[1.3] md:mb-20 md:text-4xl md:leading-[1.24] lg:text-[48px] lg:leading-[1.22] xl:text-[54px] xl:leading-[1.2] ${playfair.className}`}
              />

              {/* Image Slider Component wrapped with fade/y animation */}
              <motion.div
                className="flex w-full justify-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <LazyWebGLSlider
                  images={media.secondSliderImages}
                  autoplay
                  noRounded
                  className="w-[85vw] !max-w-[1150px]"
                />
              </motion.div>

              {/* Location Heading & Description Paragraphs */}
              <RevealLabel
                text={t('location_heading')}
                className={`mt-12 text-center text-[10px] font-semibold tracking-[0.14em] text-[#0D2D40] uppercase sm:text-[11px] md:mt-16 md:text-xs ${lexendPeta.className}`}
              />

              <div
                className={`mt-6 max-w-[680px] space-y-4 px-4 text-center text-sm leading-[1.85] font-light text-[#0D2D40]/85 sm:text-base sm:leading-[1.9] md:text-[16px] md:leading-[1.95] ${inter.className}`}
              >
                <RevealParagraph text={t('location_desc_1')} />
                <RevealParagraph text={t('location_desc_2')} delay={0.24} />
              </div>
            </div>
          </div>{' '}
          {/* End of content wrapper */}
        </div>{' '}
        {/* End of solid Mist Breeze background div */}
      </motion.div>
    </section>
  );
}
