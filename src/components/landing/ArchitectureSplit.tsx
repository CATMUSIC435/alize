'use client';

import { motion, useMotionTemplate, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';
import { inter, playfair } from '@/utils/Fonts';
import { CircleButton } from './CircleButton';

export function ArchitectureSplit() {
  const tRaw = useTranslations('Index');
  const tAlt = useTranslations('MediaAlt');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Split image merge (0 to 0.18)
  const leftX = useTransform(scrollYProgress, [0, 0.18], ['-7vw', '0vw']);
  const rightX = useTransform(scrollYProgress, [0, 0.18], ['7vw', '0vw']);

  // Image container expands to full screen (0.18 to 0.38) using GPU clip-path (zero layout reflow)
  const insetY = useTransform(scrollYProgress, [0.18, 0.38], [12.5, 0]);
  const insetX = useTransform(scrollYProgress, [0.18, 0.38], [11, 0]);
  const containerClipPath = useMotionTemplate`inset(${insetY}vh ${insetX}vw)`;
  // Foreground flowers fly out as image expands (0.18 to 0.38)
  const leftFlowerX = useTransform(scrollYProgress, [0.18, 0.38], ['0vw', '-150vw']);
  const leftFlowerScale = useTransform(scrollYProgress, [0.18, 0.38], [1, 2.2]);

  const rightFlowerY = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const rightFlowerX = useTransform(scrollYProgress, [0.18, 0.38], ['0vw', '150vw']);
  const rightFlowerScale = useTransform(scrollYProgress, [0.18, 0.38], [1, 2.2]);
  const flowersOpacity = useTransform(scrollYProgress, [0.32, 0.38], [1, 0]);
  const flowersVisibility = useTransform(scrollYProgress, (v) => (v > 0.38 ? 'hidden' : 'visible'));

  // Step 2: "KIẾN TRÚC" text appears after full image is revealed (0.36 to 0.48), lifts gently clear of header (0.48 to 0.65), exits softly (0.92 to 0.98)
  const scrimOpacity = useTransform(scrollYProgress, [0.32, 0.5], [0.15, 1]);
  const textOpacity = useTransform(scrollYProgress, [0.36, 0.48, 0.92, 0.98], [0, 1, 1, 0]);
  const textScale = useTransform(scrollYProgress, [0.36, 0.48], [0.92, 1]);
  const textY = useTransform(scrollYProgress, [0.48, 0.65], ['2vh', '-2vh']);

  // Step 3: Narrative Description & Redirect Button appear after "KIẾN TRÚC" lifts (0.58 to 0.74), exits softly (0.92 to 0.98)
  const descOpacity = useTransform(scrollYProgress, [0.58, 0.74, 0.92, 0.98], [0, 1, 1, 0]);
  const descY = useTransform(
    scrollYProgress,
    [0.58, 0.74, 0.92, 0.98],
    ['28px', '0px', '0px', '-20px'],
  );

  return (
    <div
      id="concept"
      ref={containerRef}
      data-nav-theme="light"
      className="bg-textured-sand relative h-[280svh] w-full scroll-mt-24 md:h-[300vh]"
    >
      <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden">
        {/* Split Image Container */}
        <motion.div
          style={{
            clipPath: containerClipPath,
          }}
          className="relative flex h-full w-full overflow-hidden"
        >
          {/* Left Half Container */}
          <motion.div
            style={{ x: leftX }}
            className="relative h-full w-1/2 overflow-hidden will-change-transform"
          >
            {/* Inner Image (200% of half = exact 100% of parent, avoiding 100vw scrollbar mismatch) */}
            <div className="absolute top-0 left-0 h-full w-[200%]">
              <Image
                src={media.architectureSplitImage}
                alt={tAlt('architecture_wind')}
                fill
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          </motion.div>

          {/* Right Half Container */}
          <motion.div
            style={{ x: rightX }}
            className="relative h-full w-1/2 overflow-hidden bg-transparent will-change-transform"
          >
            {/* Inner Image (200% of half = exact 100% of parent, anchored right) */}
            <div className="absolute top-0 right-0 h-full w-[200%]">
              <Image
                src={media.architectureSplitImage}
                alt={tAlt('architecture_facade')}
                fill
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          </motion.div>

          {/* Adaptive dark coastal scrim ensuring crisp WCAG contrast for display & body typography */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: scrimOpacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#0D2D40]/62 via-[#0D2D40]/38 to-[#0D2D40]/82"
          />
        </motion.div>

        {/* The "ARCHITECTURE" Text */}
        <motion.div
          style={{ opacity: textOpacity, scale: textScale, x: '-50%', y: textY }}
          className="pointer-events-none absolute top-[15svh] left-1/2 z-20 flex w-full items-center justify-center px-4 will-change-transform sm:top-[20vh] md:top-[22vh]"
        >
          <h2
            className={`w-full text-center text-[11vw] leading-none font-medium tracking-tight whitespace-nowrap text-white uppercase sm:text-[12vw] md:text-[11vw] ${playfair.className}`}
            style={{ textShadow: '0 10px 32px rgba(5,12,24,0.72)' }}
          >
            {t('architecture')}
          </h2>
        </motion.div>

        {/* Foreground Surging Ocean Waves parting outward as the architecture expands */}
        <motion.div
          style={{
            x: leftFlowerX,
            scale: leftFlowerScale,
            opacity: flowersOpacity,
            visibility: flowersVisibility,
          }}
          className="pointer-events-none absolute bottom-2 left-[-4vw] z-30 hidden w-[42vw] max-w-[480px] will-change-transform md:block"
        >
          <BougainvilleaAccent
            variant="01"
            swayDuration="7.8s"
            className="h-full w-full"
            imgClassName="opacity-95"
          />
        </motion.div>

        <motion.div
          style={{
            y: rightFlowerY,
            x: rightFlowerX,
            scale: rightFlowerScale,
            opacity: flowersOpacity,
            visibility: flowersVisibility,
          }}
          className="pointer-events-none absolute top-[18%] right-[-4vw] z-30 hidden w-[42vw] max-w-[480px] will-change-transform md:block"
        >
          <BougainvilleaAccent
            variant="02"
            swayDuration="8.6s"
            swayDelay="-2.2s"
            className="h-full w-full -scale-x-100"
            imgClassName="opacity-95"
          />
        </motion.div>

        {/* Description and Button - Directly embedded inside the sticky viewport */}
        <motion.div
          style={{ opacity: descOpacity, y: descY }}
          className="pointer-events-none absolute right-0 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] left-0 z-40 flex w-full flex-col px-5 sm:bottom-10 sm:px-6 md:bottom-16 md:px-[8vw] lg:bottom-20"
        >
          <div className="flex w-full flex-col items-start justify-between gap-4 sm:gap-6 md:flex-row md:items-end md:gap-0">
            {/* Left Text */}
            <div className="flex w-full flex-col justify-start md:w-2/3 lg:w-3/5">
              <h3
                className={`max-w-[92vw] text-[15.5px] leading-[1.45] font-medium text-white uppercase sm:text-[20px] md:max-w-[50vw] md:text-[2.3vw] md:leading-[1.32] xl:text-[1.9vw] ${playfair.className}`}
                style={{
                  textShadow: '0 6px 22px rgba(5,12,24,0.8)',
                }}
              >
                {t('architecture_split_title')}
              </h3>

              <div
                className={`mt-3.5 flex flex-col space-y-1.5 text-[10px] font-bold tracking-[0.16em] text-white/92 sm:mt-5 sm:tracking-[0.2em] md:mt-8 md:space-y-2 md:text-[11px] ${inter.className}`}
                style={{ textShadow: '0 3px 12px rgba(5,12,24,0.88)' }}
              >
                <span className="text-[#E8C59B]">{t('architecture_split_author')}</span>
                <span className="text-white/88 uppercase">{t('architecture_split_studio')}</span>
              </div>
            </div>

            {/* Right Button */}
            <div className="pointer-events-auto flex w-full justify-start md:w-auto md:justify-end">
              <CircleButton
                text={t('book_a_call_now')}
                href="/contact"
                variant="light"
                size="sm"
                className="border-white/60 bg-[#0D2D40]/40 backdrop-blur-md hover:border-white hover:bg-[#0D2D40]/60 md:h-44 md:w-44 lg:h-52 lg:w-52"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
