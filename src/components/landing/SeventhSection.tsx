'use client';

import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useState, useRef } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { lexendPeta, playfair } from '@/utils/Fonts';
import { CircleButton } from './CircleButton';
import { LazyWebGLSlider } from './LazyWebGLSlider';
import { ALIZE_EASE } from './RevealText';

export function SeventhSection() {
  const tRaw = useTranslations('Index');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Scale the background up to 1.3x as the next section scrolls over it
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.3]);

  const amenities = [
    t('gated_community'),
    t('swimming_pool'),
    t('parking_area'),
    t('spa_gym'),
    t('landscaping'),
  ];

  const quotes = [
    t('seventh_quote_1'),
    t('seventh_quote_2'),
    t('seventh_quote_3'),
    t('seventh_quote_4'),
    t('seventh_quote_5'),
  ];

  return (
    <section
      ref={sectionRef}
      data-nav-theme="light"
      className="relative min-h-[600px] w-full overflow-hidden bg-[#0D2D40] perspective-[1000px] md:min-h-screen"
    >
      {/* Background Image with 3D Transition */}
      <motion.div
        style={{ scale: bgScale }}
        className="absolute inset-0 h-full w-full origin-center will-change-transform"
      >
        <LazyWebGLSlider
          images={media.seventhBgImages}
          activeIndex={activeIdx}
          hideControls
          absoluteFill
          noRounded
        />

        {/* Soft Gradient Overlay for better text readability */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0D2D40]/85 via-[#0D2D40]/20 to-transparent"></div>
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#0D2D40]/45 via-transparent to-[#0D2D40]/60"></div>
        {/* Seamless bottom blend into Alizé Deep Blue #0D2D40 */}
        <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-48 bg-gradient-to-b from-transparent to-[#0D2D40]"></div>
      </motion.div>

      {/* Absolute positioning for Amenities List (Top Right on mobile, Middle Right on desktop) */}
      <div className="absolute top-28 right-6 z-30 md:top-[25%] md:right-24 lg:right-32 xl:top-[20%] xl:right-40">
        <motion.ul
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.07, delayChildren: 0.14 },
            },
          }}
          className="group/amenities flex flex-col items-end space-y-2 md:items-start md:space-y-2.5"
        >
          {amenities.map((amenity, index) => {
            const isActive = index === activeIdx;
            return (
              <motion.li
                key={index}
                variants={{
                  hidden: { opacity: 0, x: 24 },
                  visible: {
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.72, ease: ALIZE_EASE },
                  },
                }}
                className="w-full"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveIdx(index);
                  }}
                  className={`relative w-full cursor-pointer text-right text-sm tracking-[0.12em] uppercase transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] sm:text-lg md:text-left md:text-xl lg:text-[24px] ${playfair.className} ${
                    isActive
                      ? 'translate-x-0 text-white'
                      : 'text-white/45 group-hover/amenities:text-white/25 hover:translate-x-1 hover:!text-[#B2D4CD]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute top-0 -right-4 bottom-0 w-[1.5px] bg-[#B2D4CD] md:right-auto md:-left-6"
                      transition={{ duration: 0.55, ease: ALIZE_EASE }}
                    />
                  )}
                  {amenity}
                </button>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>

      {/* Main Content (Bottom Left Quote and Bottom Right Circle) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end p-5 pb-10 sm:p-8 sm:pb-12 md:p-16 md:pb-12 lg:p-24">
        {/* Inner wrapper to handle row/col layout cleanly on mobile, tablet & desktop */}
        <div className="flex w-full flex-col items-start justify-between gap-6 md:flex-row md:items-end md:gap-0">
          {/* Left Column: Quote */}
          <div className="pointer-events-auto flex w-full flex-col items-start text-left md:max-w-[54%] lg:max-w-[44%]">
            <div className="mb-4 min-h-[22px] overflow-hidden py-1 md:mb-8 md:min-h-[32px]">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={activeIdx}
                  initial={{ opacity: 0, y: '100%' }}
                  animate={{ opacity: 1, y: '0%' }}
                  exit={{ opacity: 0, y: '-80%' }}
                  transition={{ duration: 0.55, ease: ALIZE_EASE }}
                  className={`text-[10.5px] font-medium tracking-[0.14em] text-[#B2D4CD] uppercase will-change-transform md:text-[13px] ${lexendPeta.className}`}
                >
                  {amenities[activeIdx]}
                </motion.h2>
              </AnimatePresence>
            </div>
            <div className="relative min-h-[120px] w-full sm:min-h-[140px] md:min-h-[210px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIdx}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: {
                      transition: { staggerChildren: 0.015 },
                    },
                    exit: {
                      opacity: 0,
                      y: -12,
                      transition: { duration: 0.25, ease: 'easeIn' },
                    },
                  }}
                  className="absolute top-0 left-0 w-full"
                >
                  <p
                    className={`text-sm leading-[1.35] tracking-tight text-white uppercase sm:text-base md:text-[2.1vw] lg:text-[26px] ${playfair.className}`}
                  >
                    <span className="flex w-full flex-wrap justify-start gap-x-[0.22em] gap-y-[0.12em] md:gap-y-[0.25em]">
                      {(quotes[activeIdx] ?? '')
                        .trim()
                        .split(/\s+/u)
                        .filter(Boolean)
                        .map((word, i) => (
                          <span
                            key={i}
                            className={`-my-[0.14em] inline-block overflow-hidden py-[0.14em] ${i === 0 ? 'ml-6 md:ml-16' : ''}`}
                          >
                            <motion.span
                              className="inline-block origin-bottom will-change-transform"
                              variants={{
                                hidden: { opacity: 0, y: '108%' },
                                visible: {
                                  opacity: 1,
                                  y: '0%',
                                  transition: { duration: 0.68, ease: ALIZE_EASE },
                                },
                              }}
                            >
                              {word}
                            </motion.span>
                          </span>
                        ))}
                    </span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Circle Button (flows cleanly below quote on mobile, never overlaps) */}
          <div className="pointer-events-auto self-end md:self-auto">
            <CircleButton
              text={t('book_a_call_now')}
              href="/contact"
              variant="light"
              className="!h-24 !w-24 sm:!h-32 sm:!w-32 md:!h-48 md:!w-48 lg:!h-[240px] lg:!w-[240px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
