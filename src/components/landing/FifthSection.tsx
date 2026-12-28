'use client';

import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { inter } from '@/utils/Fonts';
import { ALIZE_EASE } from './RevealText';

export function FifthSection() {
  const tRaw = useTranslations('Index');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { margin: '300px' });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const defaultLandmark = {
    id: 'my-khe',
    image: media.fifthLandmarkImages[0] ?? '/landmarks/my-khe-beach.jpg',
    title: t('landmark_1_title'),
    subtitle: t('new_golden_mile'),
    tag: t('landmark_1_tag'),
  };

  const landmarks = [
    defaultLandmark,
    {
      id: 'cau-vang',
      image: media.fifthLandmarkImages[1] ?? '/landmarks/cau-vang-bana.jpg',
      title: t('landmark_2_title'),
      subtitle: t('landmark_2_sub'),
      tag: t('landmark_2_tag'),
    },
    {
      id: 'ngu-hanh-son',
      image: media.fifthLandmarkImages[2] ?? '/landmarks/ngu-hanh-son.jpg',
      title: t('landmark_3_title'),
      subtitle: t('landmark_3_sub'),
      tag: t('landmark_3_tag'),
    },
  ];

  // Gentle auto-fade carousel cycle every 3 seconds when visible and tab is active
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (isInView && !isPaused) {
      timer = setInterval(() => {
        if (!document.hidden) {
          setCurrentIndex((prev) => (prev + 1) % landmarks.length);
        }
      }, 3000);
    }
    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [isInView, isPaused, landmarks.length]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % landmarks.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? landmarks.length - 1 : prev - 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) {
      return;
    }
    const touchEndX = e.changedTouches[0]?.clientX ?? 0;
    const diff = touchStartX - touchEndX;
    if (diff > 50) {
      goToNext();
    } else if (diff < -50) {
      goToPrev();
    }
    setTouchStartX(null);
  };

  const currentLandmark = landmarks[currentIndex] ?? defaultLandmark;

  return (
    <section
      ref={sectionRef}
      data-nav-theme="light"
      onMouseEnter={() => {
        setIsPaused(true);
      }}
      onMouseLeave={() => {
        setIsPaused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-[100vh] w-full overflow-hidden bg-gradient-to-b from-[#F5F3EE] via-[#78A8D8] to-[#78A8D8]"
    >
      {/* Background Landscape Crossfade Carousel */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={currentLandmark.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: 'easeInOut' }}
            className="absolute inset-0 z-0 [mask-image:linear-gradient(to_bottom,transparent,black_15%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_15%)]"
          >
            <Image
              src={currentLandmark.image}
              alt={currentLandmark.title}
              fill
              sizes="100vw"
              className="object-cover object-bottom"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Marquee 1 - Fast Clouds (Foreground) */}
      <motion.div
        className="pointer-events-none absolute top-[-15vh] left-0 z-10 flex w-[200vw] opacity-90"
        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
        animate={isInView ? { x: [0, '-50%'] } : undefined}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        {/* Set 1 */}
        <div className="flex w-[100vw] items-start justify-between px-[5vw]">
          <Image
            src="/6a0fa3c6c9c3c584d9d78d85_img_clouds_02.avif"
            alt=""
            width={800}
            height={500}
            style={{ height: 'auto' }}
            className="h-auto w-[45vw] max-w-[800px] object-contain"
          />
          <Image
            src="/6a0fa3c60405a99c8530535e_img_clouds_33.avif"
            alt=""
            width={1000}
            height={600}
            style={{ height: 'auto' }}
            className="h-auto w-[50vw] max-w-[1000px] object-contain"
          />
        </div>
        {/* Set 2 (Duplicate for seamless loop) */}
        <div className="flex w-[100vw] items-start justify-between px-[5vw]">
          <Image
            src="/6a0fa3c6c9c3c584d9d78d85_img_clouds_02.avif"
            alt=""
            width={800}
            height={500}
            style={{ height: 'auto' }}
            className="h-auto w-[45vw] max-w-[800px] object-contain"
          />
          <Image
            src="/6a0fa3c60405a99c8530535e_img_clouds_33.avif"
            alt=""
            width={1000}
            height={600}
            style={{ height: 'auto' }}
            className="h-auto w-[50vw] max-w-[1000px] object-contain"
          />
        </div>
      </motion.div>

      {/* Marquee 2 - Slow Clouds (Background) */}
      <motion.div
        className="pointer-events-none absolute top-[-5vh] left-0 z-10 flex w-[200vw] opacity-80"
        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
        animate={isInView ? { x: [0, '-50%'] } : undefined}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
      >
        {/* Set 1 */}
        <div className="flex w-[100vw] items-start justify-around">
          <Image
            src="/6a0fa3c6685d7bb04792137a_img_clouds_47.avif"
            alt=""
            width={900}
            height={550}
            style={{ height: 'auto' }}
            className="mt-10 h-auto w-[55vw] max-w-[900px] object-contain"
          />
          <Image
            src="/6a0fa3c6c9c3c584d9d78d85_img_clouds_02.avif"
            alt=""
            width={600}
            height={400}
            style={{ height: 'auto' }}
            className="mt-20 h-auto w-[35vw] max-w-[600px] object-contain"
          />
        </div>
        {/* Set 2 (Duplicate for seamless loop) */}
        <div className="flex w-[100vw] items-start justify-around">
          <Image
            src="/6a0fa3c6685d7bb04792137a_img_clouds_47.avif"
            alt=""
            width={900}
            height={550}
            style={{ height: 'auto' }}
            className="mt-10 h-auto w-[55vw] max-w-[900px] object-contain"
          />
          <Image
            src="/6a0fa3c6c9c3c584d9d78d85_img_clouds_02.avif"
            alt=""
            width={600}
            height={400}
            style={{ height: 'auto' }}
            className="mt-20 h-auto w-[35vw] max-w-[600px] object-contain"
          />
        </div>
      </motion.div>

      {/* Location Text Overlay & Interactive Scene Switcher */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.09, delayChildren: 0.14 },
          },
        }}
        className="absolute right-[7vw] bottom-[12vh] z-30 flex w-[280px] flex-col items-start text-white select-none sm:w-[320px] md:right-[8vw] md:bottom-[15vh] md:w-[360px] lg:bottom-[16vh]"
      >
        {landmarks.map((landmark, idx) => {
          const isActive = idx === currentIndex;
          return (
            <motion.div
              key={landmark.id}
              variants={{
                hidden: { opacity: 0, x: 20 },
                visible: {
                  opacity: 1,
                  x: 0,
                  transition: { duration: 0.72, ease: ALIZE_EASE },
                },
              }}
              className="flex flex-col items-start"
            >
              {idx > 0 && (
                <div
                  className={`my-2.5 ml-1 h-[22px] w-[1px] transition-opacity duration-300 ${
                    isActive || idx - 1 === currentIndex
                      ? 'bg-white opacity-80'
                      : 'bg-white opacity-35'
                  }`}
                />
              )}

              <button
                type="button"
                onClick={() => {
                  if (isActive) {
                    goToNext();
                  } else {
                    setCurrentIndex(idx);
                  }
                }}
                title="Bấm để chuyển cảnh"
                aria-label={`Chuyển sang ${landmark.title}`}
                className="group relative flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2D4CD]"
              >
                <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
                  <span
                    className={`h-1 w-1 rounded-full bg-white transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-35 group-hover:opacity-75'
                    }`}
                  />
                  {isActive && (
                    <motion.span
                      layoutId="fifthLandmarkRing"
                      transition={{ duration: 0.5, ease: ALIZE_EASE }}
                      className="absolute inset-0 rounded-full border border-white/80"
                    />
                  )}
                </span>
                <h3
                  className={`text-[10px] leading-snug tracking-widest whitespace-nowrap uppercase transition-all duration-300 md:text-[12px] ${
                    isActive
                      ? 'font-bold text-white opacity-100'
                      : 'font-normal text-white opacity-55 hover:opacity-90'
                  } ${inter.className}`}
                >
                  {landmark.title}
                </h3>
              </button>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
