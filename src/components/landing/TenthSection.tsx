'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { lexendPeta, playfair } from '@/utils/Fonts';
import { CircleButton } from './CircleButton';
import { ALIZE_EASE, RevealLabel } from './RevealText';

export function TenthSection() {
  const tRaw = useTranslations('Index');
  const tAlt = useTranslations('MediaAlt');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const targetRef = useRef<HTMLDivElement>(null);

  // 200vh container gives enough room to scroll and animate
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end end'],
  });

  // Exit animation when scrolling past the section
  const { scrollYProgress: exitProgress } = useScroll({
    target: targetRef,
    offset: ['end end', 'end start'],
  });

  // Animations based on scroll position

  const textY = useTransform(scrollYProgress, [0, 0.45], ['0%', '-14%']);
  const textOpacity = useTransform(scrollYProgress, [0.42, 0.62], [1, 0]);

  const buttonOpacity = useTransform(scrollYProgress, [0.55, 0.78], [0, 1]);
  const buttonScale = useTransform(scrollYProgress, [0.55, 0.78], [0.85, 1]);

  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '5%']);

  const exitScale = useTransform(exitProgress, [0, 0.75, 1], [1, 0.42, 0.32]);

  return (
    <section
      ref={targetRef}
      data-nav-theme="light"
      className="relative h-[200vh] w-full bg-[#0D2D40]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <motion.div
          style={{ scale: exitScale }}
          className="relative h-full w-full origin-center overflow-hidden"
        >
          {/* Background Image */}
          <motion.div
            style={{ scale: imageScale, y: imageY }}
            className="absolute inset-0 h-full w-full"
          >
            <Image
              src={media.tenthBgImage}
              alt={tAlt('ocean_panorama')}
              fill
              sizes="100vw"
              className="object-cover"
            />
            {/* Balanced maritime vignette keeping ocean horizon luminous and display headline crisp */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0D2D40]/42 via-[#0D2D40]/20 to-[#0D2D40]/56" />
          </motion.div>

          {/* Text Content (Moves up and fades out cleanly before button arrives) */}
          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="absolute inset-0 flex flex-col items-center justify-center px-6"
          >
            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.1, delayChildren: 0.08 },
                },
              }}
              className={`text-center text-[11vw] leading-[1.22] font-medium tracking-tight text-white uppercase md:text-[8.5vw] md:leading-[1.18] lg:text-[7.2vw] ${playfair.className}`}
              style={{ textShadow: '0 10px 30px rgba(13,45,64,0.45)' }}
            >
              {t('perfect_sea_views')
                .split('\n')
                .map((line, i) => (
                  <span key={i} className="-my-[0.22em] block overflow-hidden py-[0.22em]">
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
            <div
              className={`mt-10 text-[9px] font-medium tracking-[0.2em] text-[#F0EBE1] uppercase md:mt-12 md:text-[11px] md:tracking-[0.24em] ${lexendPeta.className}`}
              style={{ textShadow: '0 5px 15px rgba(13,45,64,0.45)' }}
            >
              <RevealLabel text={t('from_rooftop_terraces')} delay={0.28} />
            </div>
          </motion.div>

          {/* Button Content (Second half of scroll) */}
          <motion.div
            style={{ opacity: buttonOpacity, scale: buttonScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="pointer-events-auto mt-32 md:mt-80">
              <CircleButton text={t('view_available')} href="/apartments" variant="light" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
