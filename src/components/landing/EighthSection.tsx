'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';
import { inter, lexendPeta, pinyonScript, playfair } from '@/utils/Fonts';
import { CircleButton } from './CircleButton';
import { LazyWebGLSlider } from './LazyWebGLSlider';
import { ALIZE_EASE, RevealHeading, RevealLabel, RevealParagraph } from './RevealText';

const pinyon = pinyonScript;

export function EighthSection() {
  const tRaw = useTranslations('Index');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const rightColumnY = useTransform(scrollYProgress, [0, 1], [100, -200]);

  return (
    <div className="relative w-full bg-[#0D2D40]">
      <section
        ref={sectionRef}
        data-nav-theme="dark"
        className="bg-textured-sand relative z-20 w-full [border-top-left-radius:50vw] [border-top-right-radius:50vw] pt-[10vh] pb-6 text-[#0D2D40] md:pt-[18vw] lg:pb-32"
      >
        {/* Center Title */}
        <div className="flex w-full flex-col items-center text-center">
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
            className={`flex flex-col items-center text-[9.5vw] leading-[1.06] font-normal tracking-[0.03em] text-[#0D2D40] uppercase md:text-[8.2vw] md:leading-[0.98] ${playfair.className}`}
          >
            {t('the_space')
              .split('\n')
              .map((line, i) => (
                <span key={i} className="-my-[0.12em] block overflow-hidden py-[0.12em]">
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
                    {line}
                  </motion.span>
                </span>
              ))}
          </motion.h2>
          <motion.span
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.95, delay: 0.34, ease: ALIZE_EASE }}
            className={`relative z-10 ml-[2vw] pt-6 text-[16vw] leading-[0.85] text-[#0D2D40] will-change-transform md:ml-[4vw] md:pt-18 md:text-[11vw] md:leading-[0.55] ${pinyon.className}`}
          >
            {t('live_in')}
          </motion.span>
        </div>

        {/* Content Layout */}
        <div className="relative mt-16 flex w-full flex-col lg:mt-40 lg:flex-row">
          {/* Left Column (Terrace Image & Bougainvillea) */}
          <div className="relative mt-4 w-full lg:mt-28 lg:w-[45%]">
            <div className="relative flex h-[480px] w-full items-center justify-end rounded-r-xl sm:h-[580px] lg:h-[860px] lg:w-[90%] lg:rounded-none">
              {/* Flower Image */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="absolute top-1/2 left-1/2 z-10 h-[75%] w-[80%] -translate-x-1/2 -translate-y-1/2 shadow-2xl md:h-[80%] md:w-[70%]"
              >
                <Image
                  src={media.eighthTerraceImage}
                  alt="Sân hiên nghỉ dưỡng ven biển Alizé Residence Đà Nẵng"
                  fill
                  sizes="(max-width: 768px) 80vw, 35vw"
                  className="object-cover"
                />
              </motion.div>

              {/* Surging Ocean Wave Accent framing the terrace photo */}
              <BougainvilleaAccent
                variant="02"
                swayDuration="7.6s"
                swayDelay="-2.5s"
                className="absolute -right-6 bottom-6 z-30 hidden w-[64%] max-w-[380px] -scale-x-100 md:block"
              />
            </div>

            {/* Upgrades List */}
            <div className="mt-16 flex w-full justify-start pl-8 md:mt-16 md:pl-[8vw]">
              <div className="max-w-[400px]">
                <RevealLabel
                  text={t('optional_upgrades')}
                  align="left"
                  className={`mb-4 text-[9.5px] font-semibold tracking-[0.14em] text-[#0D2D40] uppercase md:text-[10.5px] ${lexendPeta.className}`}
                />
                <motion.ul
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={{
                    hidden: {},
                    visible: {
                      transition: { staggerChildren: 0.08, delayChildren: 0.14 },
                    },
                  }}
                  className={`space-y-2 text-[11px] font-semibold tracking-[0.12em] text-[#0D2D40]/85 uppercase md:text-[12px] ${inter.className}`}
                >
                  {[t('private_jacuzzi'), t('ev_charging'), t('photovoltaic')].map((item, idx) => (
                    <motion.li
                      key={idx}
                      variants={{
                        hidden: { opacity: 0, y: 12 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.65, ease: ALIZE_EASE },
                        },
                      }}
                    >
                      {item}
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            </div>
          </div>

          {/* Right Column (Balcony Image & Text) */}
          <motion.div
            style={{ y: rightColumnY, willChange: 'transform' }}
            className="relative z-10 mt-16 flex w-full flex-col px-5 sm:px-8 lg:mt-0 lg:w-[55%] lg:px-0"
          >
            {/* Balcony Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 1, ease: ALIZE_EASE }}
              className="relative h-[38vh] w-full self-end shadow-xl sm:h-[46vh] lg:h-[65vh] lg:w-[95%]"
            >
              <Image
                src={media.eighthBalconyImage}
                alt="Ban công toàn cảnh biển Mỹ Khê tại Alizé Residence Đà Nẵng"
                fill
                sizes="(max-width: 768px) 100vw, 55vw"
                className="object-cover object-center"
              />
            </motion.div>

            {/* Text Content */}
            <div className="mt-16 flex w-full flex-col px-4 md:mt-28 md:px-16 xl:px-24">
              <RevealHeading
                as="h3"
                align="left"
                text={t('every_detail')}
                className={`text-3xl leading-[1.15] font-normal tracking-[0.02em] whitespace-pre-line text-[#0D2D40] uppercase md:text-[2.6vw] md:leading-[1.18] xl:text-[2.3vw] ${playfair.className}`}
              />

              <div className="mt-12 flex w-full justify-end md:mt-20">
                <RevealParagraph
                  text={t('underfloor_heating')}
                  className={`w-[90%] text-xs leading-[1.85] text-[#0D2D40]/82 md:w-[64%] md:text-[15px] ${inter.className}`}
                />
              </div>

              {/* Massive Circle Button */}
              <div className="mt-14 flex justify-start md:mt-20 md:ml-[10%]">
                <CircleButton text={t('view_available')} href="/apartments" variant="dark" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-height Image Slider */}
        <div className="mt-20 mb-20 w-full md:mt-28 md:mb-32">
          <LazyWebGLSlider
            images={media.eighthSliderImages}
            fullHeight
            alignRight
            controlsLeft
            noRounded
            autoplay
          />
        </div>
      </section>
    </div>
  );
}
