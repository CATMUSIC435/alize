'use client';

import useEmblaCarousel from 'embla-carousel-react';
import type { Variants } from 'framer-motion';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { AlizeSkyVoidMark } from '@/components/ui/AlizeBrandMotifs';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { LazyWebGLSlider } from './LazyWebGLSlider';
import { InvestmentPolicyModal, ResidenceMiniBlueprint } from './ResidenceMiniBlueprint';
import { ALIZE_EASE, RevealHeading, RevealLine } from './RevealText';

// Architectural Easing Curves
const EASE_OUT = ALIZE_EASE;
const EASE_IN = [0.5, 0, 0.75, 0] as const;

type SixthSlideDefault = {
  bedrooms: string;
  area: string;
  descKey: 'slide_1_desc' | 'slide_2_desc' | 'slide_3_desc';
  btnKey: 'slide_1_btn' | 'slide_2_btn' | 'slide_3_btn';
  titleKey: 'slide_1_title' | 'slide_2_title' | 'slide_3_title';
  viewKey: 'slide_1_view' | 'slide_2_view' | 'slide_3_view';
  highlightsKey: 'slide_1_highlights' | 'slide_2_highlights' | 'slide_3_highlights';
};

const SIXTH_SLIDE_DEFAULTS: readonly SixthSlideDefault[] = [
  {
    bedrooms: '3',
    area: '142 — 202 M²',
    descKey: 'slide_1_desc',
    btnKey: 'slide_1_btn',
    titleKey: 'slide_1_title',
    viewKey: 'slide_1_view',
    highlightsKey: 'slide_1_highlights',
  },
  {
    bedrooms: '2-3',
    area: '124 — 244 M²',
    descKey: 'slide_2_desc',
    btnKey: 'slide_2_btn',
    titleKey: 'slide_2_title',
    viewKey: 'slide_2_view',
    highlightsKey: 'slide_2_highlights',
  },
  {
    bedrooms: '4',
    area: '250 — 300 M²',
    descKey: 'slide_3_desc',
    btnKey: 'slide_3_btn',
    titleKey: 'slide_3_title',
    viewKey: 'slide_3_view',
    highlightsKey: 'slide_3_highlights',
  },
];

function buildSixthSlides(
  sixthSlides: { bedrooms: string; area: string; image: string }[],
  resolveText: (
    key:
      | SixthSlideDefault['descKey']
      | SixthSlideDefault['btnKey']
      | SixthSlideDefault['titleKey']
      | SixthSlideDefault['viewKey']
      | SixthSlideDefault['highlightsKey'],
  ) => string,
) {
  return SIXTH_SLIDE_DEFAULTS.map((defaults, idx) => {
    const item = sixthSlides[idx];
    return {
      bedrooms: item?.bedrooms ?? defaults.bedrooms,
      area: item?.area ?? defaults.area,
      image: item?.image ?? '',
      description: resolveText(defaults.descKey),
      buttonText: resolveText(defaults.btnKey),
      title: resolveText(defaults.titleKey),
      view: resolveText(defaults.viewKey),
      highlights: resolveText(defaults.highlightsKey),
    };
  });
}

export function SixthSection() {
  const tRaw = useTranslations('Index');
  const tAlt = useTranslations('MediaAlt');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const [mobileEmblaRef, mobileEmblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const slideImages = media.sixthSlides.map((s) => s.image);
  const slides = buildSixthSlides(media.sixthSlides, t);
  const activeSlide = slides[selectedIndex] ?? {
    bedrooms: '',
    area: '',
    image: '',
    description: '',
    buttonText: '',
    title: '',
    view: '',
    highlights: '',
  };

  const handleNext = () => {
    setSelectedIndex((curr) => {
      const next = curr === slides.length - 1 ? 0 : curr + 1;
      mobileEmblaApi?.scrollTo(next);
      return next;
    });
    setProgressKey((k) => k + 1);
  };

  const handlePrev = () => {
    setSelectedIndex((curr) => {
      const prev = curr === 0 ? slides.length - 1 : curr - 1;
      mobileEmblaApi?.scrollTo(prev);
      return prev;
    });
    setProgressKey((k) => k + 1);
  };

  const handleSelect = (index: number) => {
    if (index === selectedIndex) {
      return;
    }
    setSelectedIndex(index);
    mobileEmblaApi?.scrollTo(index);
    setProgressKey((k) => k + 1);
  };

  const scrollPrev = handlePrev;
  const scrollNext = handleNext;
  const scrollTo = handleSelect;

  // IntersectionObserver to pause auto-play when out of view (threshold 0.15)
  useEffect(() => {
    const el = sectionRef.current;
    let observer: IntersectionObserver | undefined;
    if (el) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsPaused(!entry?.isIntersecting);
        },
        { threshold: 0.15 },
      );
      observer.observe(el);
    }
    return () => {
      observer?.disconnect();
    };
  }, []);

  // Visibility change to pause auto-play when tab is inactive
  useEffect(() => {
    const onVisibility = () => {
      setIsPaused(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const isScrollingRef = useRef(false);

  // Mark scrolling active so auto-play transition waits until scrolling settles without causing React re-renders
  useEffect(() => {
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      isScrollingRef.current = true;
      if (scrollTimer) {
        clearTimeout(scrollTimer);
      }
      scrollTimer = setTimeout(() => {
        isScrollingRef.current = false;
      }, 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollTimer) {
        clearTimeout(scrollTimer);
      }
    };
  }, []);

  // 6-second auto-play timer (matching Era Residence autoDuration: 6)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!isPaused) {
      timer = setTimeout(() => {
        if (isScrollingRef.current) {
          setProgressKey((k) => k + 1);
        } else {
          setSelectedIndex((curr) => {
            const next = curr === slideImages.length - 1 ? 0 : curr + 1;
            mobileEmblaApi?.scrollTo(next);
            return next;
          });
          setProgressKey((k) => k + 1);
        }
      }, 6000);
    }
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [selectedIndex, isPaused, progressKey, mobileEmblaApi, slideImages.length]);

  // Sync mobile swipe events to selectedIndex
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    if (mobileEmblaApi) {
      const onSelect = () => {
        const newIdx = mobileEmblaApi.selectedScrollSnap();
        setSelectedIndex((curr) => {
          if (curr !== newIdx) {
            setProgressKey((k) => k + 1);
            return newIdx;
          }
          return curr;
        });
      };
      mobileEmblaApi.on('select', onSelect);
      mobileEmblaApi.on('reInit', onSelect);
      cleanup = () => {
        mobileEmblaApi.off('select', onSelect);
        mobileEmblaApi.off('reInit', onSelect);
      };
    }
    return () => {
      cleanup?.();
    };
  }, [mobileEmblaApi]);

  // Left Column Specifications Animation (starts after image wipe is underway)
  const specsVariants: Variants = {
    initial: { opacity: 0, y: 20 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, delay: 0.34, ease: EASE_OUT },
    },
    exit: {
      opacity: 0,
      y: -12,
      transition: { duration: 0.24, ease: EASE_IN },
    },
  };

  // Right Column Description & Button Animation
  const descVariants: Variants = {
    initial: { opacity: 0, y: 18 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, delay: 0.4, ease: EASE_OUT },
    },
    exit: {
      opacity: 0,
      y: -10,
      transition: { duration: 0.24, ease: EASE_IN },
    },
  };

  // Title Masked Baseline Word Reveal (GPU-only, crisp Vietnamese diacritics)
  const titleWordVariants: Variants = {
    initial: { opacity: 0, y: '108%' },
    animate: (i: number) => ({
      opacity: 1,
      y: '0%',
      transition: {
        duration: 0.72,
        delay: 0.3 + i * 0.045,
        ease: EASE_OUT,
      },
    }),
    exit: {
      opacity: 0,
      y: '-40%',
      transition: {
        duration: 0.24,
        ease: EASE_IN,
      },
    },
  };

  const nextIndex = selectedIndex === slides.length - 1 ? 0 : selectedIndex + 1;

  return (
    <section
      ref={sectionRef}
      data-nav-theme="dark"
      className="sixth-section-clip relative z-20 -mt-[40px] w-full overflow-hidden bg-[#B2D4CD] pb-[80px] text-[#0D2D40] md:-mt-[80px]"
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .sixth-section-clip {
          clip-path: polygon(40px 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%, 0 40px);
        }
        @media (min-width: 768px) {
          .sixth-section-clip {
            clip-path: polygon(80px 0, calc(100% - 80px) 0, 100% 80px, 100% 100%, 0 100%, 0 80px);
          }
        }
      `,
        }}
      />
      {/* Slider Section */}
      <div className="relative min-h-0 w-full pt-12 md:min-h-[100vh] md:pt-24 lg:pt-[152px]">
        {/* MOBILE & TABLET CAROUSEL (< 1024px): Tailored luxury experience with rich cards, specs & animations */}
        <div className="mx-auto flex w-full max-w-[680px] flex-col items-center px-4 pt-2 pb-6 lg:hidden">
          {/* Mobile Header: Tag & Animated Slide Title */}
          <div className="mb-3 flex flex-col items-center text-center">
            <span
              className={`text-[9px] font-bold tracking-[0.25em] text-[#151926]/70 uppercase ${inter.className}`}
            >
              ALIZÉ RESIDENCES
            </span>
            <div className="relative mt-1 flex h-9 w-full items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.h3
                  key={selectedIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`text-2xl font-medium tracking-tight whitespace-nowrap text-[#151926] uppercase ${playfair.className}`}
                >
                  {activeSlide.title}
                </motion.h3>
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Embla Viewport with Peek Cards */}
          <div className="w-full overflow-hidden" ref={mobileEmblaRef}>
            <div className="flex touch-pan-y py-2">
              {slides.map((slide, index) => {
                const isActive = index === selectedIndex;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      scrollTo(index);
                    }}
                    aria-label={slide.title}
                    className="relative min-w-0 flex-[0_0_86%] pr-3 text-left first:pl-2"
                  >
                    <div
                      className={`relative aspect-[4/3] w-full overflow-hidden transition-all duration-500 ease-out ${
                        isActive
                          ? 'scale-100 opacity-100 shadow-[0_16px_36px_rgba(21,25,38,0.22)] ring-1 ring-white/50'
                          : 'scale-[0.93] opacity-60 shadow-md'
                      }`}
                    >
                      <Image
                        src={slide.image}
                        alt={slide.title}
                        fill
                        className="object-cover"
                        sizes="88vw"
                        unoptimized
                        priority={index === 0}
                      />
                      {/* Luxury subtle dark gradient vignette */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />

                      {/* Floating Slide Index Counter */}
                      <div
                        className={`absolute top-3.5 right-3.5 text-xs font-light tracking-[0.2em] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] ${inter.className}`}
                      >
                        0{index + 1} / 0{slides.length}
                      </div>

                      {/* Specs Overlay: Clean text with bright line underneath, no background, no rounded */}
                      <div className="absolute inset-x-5 bottom-3.5 flex items-center justify-around border-b border-white/70 pb-2.5 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                        <div className="text-center">
                          <p
                            className={`text-[8px] font-bold tracking-widest text-white/80 uppercase ${inter.className}`}
                          >
                            {t('bedrooms_label')}
                          </p>
                          <p
                            className={`text-lg leading-tight font-medium text-white ${playfair.className}`}
                          >
                            {slide.bedrooms}
                          </p>
                        </div>
                        <div className="h-6 w-[1px] bg-white/30" />
                        <div className="text-center">
                          <p
                            className={`text-[8px] font-bold tracking-widest text-white/80 uppercase ${inter.className}`}
                          >
                            {t('area_up_to_label')}
                          </p>
                          <p
                            className={`text-sm leading-tight font-medium text-white ${playfair.className}`}
                          >
                            {slide.area}
                          </p>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Controls: Prev/Next & Indicators without background or rounded */}
          <div className="mt-4 flex w-full items-center justify-center gap-6">
            <button
              type="button"
              onClick={scrollPrev}
              aria-label={tAlt('prev_slide')}
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#151926]/70 transition-colors hover:text-[#151926] active:scale-90"
            >
              <svg width="24" height="10" viewBox="0 0 28 10" fill="none" className="rotate-180">
                <path
                  d="M23 1L27 5L23 9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M27 5H1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* Sharp Indicators */}
            <div className="flex items-center gap-0">
              {slides.map((_, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      scrollTo(idx);
                    }}
                    aria-label={`Go to slide ${idx + 1}`}
                    className="flex min-h-[24px] min-w-[24px] cursor-pointer items-center justify-center px-1"
                  >
                    <span
                      className={`block h-[2px] transition-all duration-300 ${
                        isActive
                          ? 'w-7 bg-[#151926]'
                          : 'w-2.5 bg-[#151926]/25 hover:bg-[#151926]/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={scrollNext}
              aria-label={tAlt('next_slide')}
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#151926]/70 transition-colors hover:text-[#151926] active:scale-90"
            >
              <svg width="24" height="10" viewBox="0 0 28 10" fill="none">
                <path
                  d="M23 1L27 5L23 9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M27 5H1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Slide Description, Mini Blueprint & Tiered Action Buttons */}
          <div className="mt-3 flex w-full flex-col items-center px-4 text-center">
            <p
              className={`mb-2 text-[10px] font-semibold tracking-[0.12em] text-[#0D2D40]/75 uppercase ${inter.className}`}
            >
              {activeSlide.highlights}
            </p>
            <div className="relative flex min-h-[48px] w-full items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={selectedIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className={`text-xs leading-relaxed font-normal text-[#0D2D40]/90 ${inter.className}`}
                >
                  {activeSlide.description}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="mt-4 w-full max-w-[280px] text-left">
              <ResidenceMiniBlueprint
                variantIndex={selectedIndex}
                label={t('floorplan_preview_label')}
                viewLabel={activeSlide.view}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/apartments"
                className={`inline-flex items-center gap-2.5 rounded-full border border-[#0D2D40] bg-[#0D2D40] px-6 py-2.5 text-[10px] font-bold tracking-[0.14em] text-[#F0EBE1] uppercase shadow-md transition-all active:scale-95 ${inter.className}`}
              >
                <span>{activeSlide.buttonText}</span>
                <svg
                  width="14"
                  height="8"
                  viewBox="0 0 28 10"
                  fill="none"
                  className="text-[#F0EBE1]"
                >
                  <path
                    d="M23 1L27 5L23 9M27 5H1"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsPolicyOpen(true);
                }}
                className={`cursor-pointer rounded-full border border-[#0D2D40]/40 bg-transparent px-4 py-2.5 text-[9.5px] font-semibold tracking-[0.12em] text-[#0D2D40] uppercase transition-colors hover:border-[#0D2D40] hover:bg-[#0D2D40]/8 ${inter.className}`}
              >
                {t('investment_policy_cta')}
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP CAROUSEL (>= 1024px): Enriched 3-Column Architecture with Blueprint & Policy */}
        <div
          onMouseEnter={() => {
            setIsPaused(true);
          }}
          onMouseLeave={() => {
            setIsPaused(false);
          }}
          className="mx-auto hidden h-full min-h-[72vh] w-full max-w-[1440px] flex-row items-center justify-between px-[5vw] pt-10 lg:flex xl:px-[6.5vw]"
        >
          {/* Left Column (Stats + Architectural Mini-Blueprint Schematic) */}
          <div className="relative z-30 mb-8 flex h-full w-full flex-col justify-center md:mb-0 md:w-[22%] md:pr-6">
            <div className="relative flex min-h-[340px] w-full flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedIndex}
                  variants={specsVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="w-full space-y-6"
                >
                  <div className="flex items-end justify-between gap-4 border-b border-[#0D2D40]/15 pb-4">
                    <div>
                      <p
                        className={`text-[9px] font-bold tracking-[0.22em] text-[#0D2D40]/70 uppercase ${inter.className}`}
                      >
                        {t('bedrooms_label')}
                      </p>
                      <p
                        className={`mt-1 text-3xl font-normal text-[#0D2D40] xl:text-4xl ${playfair.className}`}
                      >
                        {activeSlide.bedrooms}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-[9px] font-bold tracking-[0.22em] text-[#0D2D40]/70 uppercase ${inter.className}`}
                      >
                        {t('area_up_to_label')}
                      </p>
                      <p
                        className={`mt-1 text-xl font-normal whitespace-nowrap text-[#0D2D40] xl:text-2xl ${playfair.className}`}
                      >
                        {activeSlide.area}
                      </p>
                    </div>
                  </div>

                  {/* Architectural Mini-Floorplan Preview */}
                  <ResidenceMiniBlueprint
                    variantIndex={selectedIndex}
                    label={t('floorplan_preview_label')}
                    viewLabel={activeSlide.view}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Center Column (WebGL Liquid Wave Slider) */}
          <div className="relative z-10 mb-28 h-[55vh] w-full md:mb-0 md:h-[65vh] md:w-[54%] lg:h-[72vh]">
            {/* Decoupled shadow backing plate */}
            <div className="pointer-events-none absolute inset-0 shadow-[0_20px_45px_rgba(21,25,38,0.12)]" />
            <div className="relative h-full w-full overflow-hidden">
              <LazyWebGLSlider
                images={slideImages}
                activeIndex={selectedIndex}
                onIndexChange={(idx) => {
                  handleSelect(idx);
                }}
                hideControls
                absoluteFill
                noRounded
              />
            </div>

            {/* Grand Title Over Image - Interactive 3D Char Reveal (Era Residence animateTextH) */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              title="Click to next slide"
              className="group absolute bottom-0 left-1/2 z-20 hidden h-[120px] w-[160%] -translate-x-1/2 translate-y-1/2 cursor-pointer items-center justify-center select-none md:flex"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedIndex}
                  className="pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                >
                  <h2
                    className={`flex justify-center text-[4.2vw] leading-[1.24] tracking-[0.04em] whitespace-nowrap text-[#0D2D40] uppercase transition-transform duration-300 group-hover:scale-[1.02] lg:text-[4.8vw] ${playfair.className}`}
                    style={{
                      textShadow: '0 1px 16px #B2D4CD',
                      WebkitFontSmoothing: 'antialiased',
                    }}
                  >
                    {activeSlide.title
                      .trim()
                      .split(/\s+/u)
                      .filter(Boolean)
                      .map((word, i, arr) => (
                        <span
                          key={i}
                          className="-my-[0.22em] inline-block overflow-hidden py-[0.22em]"
                        >
                          <motion.span
                            custom={i}
                            variants={titleWordVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="inline-block will-change-transform"
                          >
                            {word}
                            {i < arr.length - 1 ? '\u00A0' : ''}
                          </motion.span>
                        </span>
                      ))}
                  </h2>
                </motion.div>
              </AnimatePresence>
            </button>

            {/* Controls (Era Residence Exact Structure: [ < 01 ] ─── [ 02 > ] / 03) */}
            <div
              data-slider="pag"
              className="pointer-events-auto absolute -bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-5 whitespace-nowrap md:-bottom-24 md:gap-7"
            >
              {/* Prev Button with Arrow */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Slide"
                className="group flex shrink-0 cursor-pointer items-center gap-3 text-[#0D2D40]/75 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[#0D2D40] active:scale-95"
              >
                <svg
                  width="24"
                  height="10"
                  viewBox="0 0 28 10"
                  fill="none"
                  className="transition-transform duration-300 ease-out group-hover:-translate-x-1.5"
                >
                  <path
                    d="M5 1L1 5L5 9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M1 5H27"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  className={`inline-flex shrink-0 items-baseline gap-1.5 text-[12px] font-medium tracking-widest whitespace-nowrap text-[#0D2D40] ${inter.className}`}
                >
                  <span>{String(selectedIndex + 1).padStart(2, '0')}</span>
                  <span className="text-[11px] font-medium text-[#0D2D40]/70">
                    / {String(slides.length).padStart(2, '0')}
                  </span>
                </span>
              </button>

              {/* Progress Bar (6-second linear auto-play timer) */}
              <div
                className="relative h-[2px] w-24 shrink-0 overflow-hidden rounded-full bg-[#0D2D40]/20 md:w-36 lg:w-44"
                title="Auto-play progress"
              >
                <motion.div
                  key={progressKey}
                  className="h-full origin-left bg-[#0D2D40]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 6,
                    ease: 'linear',
                  }}
                  style={{ width: '100%', willChange: 'transform' }}
                />
              </div>

              {/* Next Slide Number + Next Button with Arrow */}
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Slide"
                className="group flex shrink-0 cursor-pointer items-center gap-3 whitespace-nowrap text-[#0D2D40]/75 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[#0D2D40] active:scale-95"
              >
                <span
                  className={`shrink-0 text-[12px] font-medium tracking-widest whitespace-nowrap text-[#151926] ${inter.className}`}
                >
                  {String(nextIndex + 1).padStart(2, '0')}
                </span>
                <svg
                  width="24"
                  height="10"
                  viewBox="0 0 28 10"
                  fill="none"
                  className="transition-transform duration-300 ease-out group-hover:translate-x-1.5"
                >
                  <path
                    d="M23 1L27 5L23 9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M27 5H1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Column (Highlights, Description & Tiered Primary/Secondary CTAs) */}
          <div className="relative z-30 mt-0 flex w-full flex-col justify-center md:w-[24%] md:pl-7 lg:pl-9">
            <div className="relative flex min-h-[300px] w-full flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedIndex}
                  variants={descVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="flex w-full flex-col"
                >
                  <span
                    className={`mb-2.5 text-[8.5px] font-semibold tracking-[0.14em] text-[#356963] uppercase ${lexendPeta.className}`}
                  >
                    {t('panorama_label')}
                  </span>
                  <p
                    className={`mb-3 text-xs font-medium tracking-[0.02em] text-[#0D2D40] ${inter.className}`}
                  >
                    {activeSlide.highlights}
                  </p>
                  <p
                    className={`text-xs leading-relaxed font-normal text-[#0D2D40]/85 lg:text-[13px] ${inter.className}`}
                  >
                    {activeSlide.description}
                  </p>

                  {/* Primary Solid CTA */}
                  <div className="mt-6 flex flex-col items-start gap-3">
                    <Link
                      href="/apartments"
                      className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-[#0D2D40] bg-[#0D2D40] px-5 py-2.5 text-[8.5px] font-medium tracking-[0.13em] text-[#F0EBE1] uppercase shadow-[0_10px_24px_rgba(13,45,64,0.16)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#356963] hover:bg-[#356963] active:scale-[0.96] ${lexendPeta.className}`}
                    >
                      <span className="relative z-10">{activeSlide.buttonText}</span>
                      <svg
                        width="14"
                        height="8"
                        viewBox="0 0 28 10"
                        fill="none"
                        className="relative z-10 transition-transform duration-300 ease-out group-hover:translate-x-1"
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

                    {/* Secondary Action Strip: Floorplan & Policy Modal */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPolicyOpen(true);
                        }}
                        className={`cursor-pointer border-b border-[#0D2D40]/40 pb-0.5 text-[9px] font-semibold tracking-[0.12em] text-[#0D2D40] uppercase transition-colors hover:border-[#356963] hover:text-[#356963] ${inter.className}`}
                      >
                        {t('investment_policy_cta')}
                      </button>
                      <Link
                        href="/floorplans"
                        className={`border-b border-transparent pb-0.5 text-[9px] font-semibold tracking-[0.12em] text-[#0D2D40]/70 uppercase transition-colors hover:border-[#0D2D40]/40 hover:text-[#0D2D40] ${inter.className}`}
                      >
                        {t('view_floorplan_cta')}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <InvestmentPolicyModal
        open={isPolicyOpen}
        onClose={() => {
          setIsPolicyOpen(false);
        }}
        residenceTitle={activeSlide.title}
        residenceArea={activeSlide.area}
        title={t('policy_modal_title')}
        subtitle={t('policy_modal_subtitle')}
        tenureTitle={t('policy_tenure_title')}
        tenureVal={t('policy_tenure_val')}
        revenueTitle={t('policy_revenue_title')}
        revenueVal={t('policy_revenue_val')}
        paymentTitle={t('policy_payment_title')}
        paymentVal={t('policy_payment_val')}
        handoverTitle={t('policy_handover_title')}
        handoverVal={t('policy_handover_val')}
        closeLabel={t('policy_close')}
        ctaContact={t('policy_cta_contact')}
        ctaFloorplans={t('policy_cta_floorplans')}
      />

      {/* Text Section Below Slider */}
      <div className="relative flex min-h-[46vh] w-full flex-col items-center justify-center overflow-hidden pt-16 pb-20 md:pt-24">
        {/* Content */}
        <div className="relative z-20 flex w-full max-w-[1200px] cursor-default flex-col items-center text-center md:px-6 md:pr-6 md:pl-16">
          {/* Sky-Void Emblem, Vertical Line & Small Text */}
          <div className="mb-14 flex flex-col items-center md:mb-20">
            <div className="mb-5">
              <AlizeSkyVoidMark tone="deepBlue" size={38} />
            </div>
            <RevealLine
              direction="vertical"
              className="mb-6 h-20 w-[1px] bg-[#0D2D40]/30 md:h-32"
              delay={0.12}
            />
            <p
              className={`max-w-[260px] text-[9px] font-medium tracking-[0.14em] whitespace-pre-line text-[#0D2D40] uppercase md:max-w-none md:text-[10px] ${lexendPeta.className}`}
            >
              {text('a_place_to_live', '')
                ? text('a_place_to_live', '').replaceAll(/<br\s*\/?>\s*(?:<\/br>)?/giu, '\n')
                : tRaw.rich('a_place_to_live', {
                    br: () => <br />,
                  })}
            </p>
          </div>

          {/* Large Architectural Heading */}
          <RevealHeading
            as="h2"
            text={t('residences_range')}
            delay={0.12}
            stagger={0.02}
            className={`mb-14 max-w-[1120px] px-4 text-center text-[20px] leading-[1.35] tracking-[0.02em] text-[#0D2D40] uppercase sm:text-[24px] md:mb-18 md:text-[3.1vw] md:leading-[1.18] lg:text-[42px] ${playfair.className}`}
          />

          {/* Bottom Architectural Sky-Void Seal */}
          <AlizeSkyVoidMark tone="deepBlue" size={34} />
        </div>
      </div>

      {/* Surging Chill-Beach Ocean Wave Accent Left Bottom (upright on Mist Breeze) */}
      <div className="pointer-events-none absolute bottom-0 left-[-3%] z-10 hidden w-[36vw] max-w-[440px] md:block">
        <BougainvilleaAccent
          variant="04"
          tone="onMist"
          swayDuration="8.2s"
          swayDelay="-1.5s"
          className="h-full w-full"
        />
      </div>
    </section>
  );
}
