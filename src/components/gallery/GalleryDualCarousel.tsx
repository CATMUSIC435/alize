'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { GalleryItem } from '@/data/gallery';
import { usePrefersReducedMotion } from '@/hooks';
import { useInViewport } from '@/hooks/useInViewport';
import { inter } from '@/utils/Fonts';
import { GalleryLightbox } from './GalleryLightbox';

type CarouselSlide = {
  item: GalleryItem;
  originalIndex: number;
};

function CarouselRowTrack(props: {
  slides: CarouselSlide[];
  direction: 'rtl' | 'ltr';
  shouldMountImages: boolean;
  isAnimating: boolean;
  onSelect: (index: number) => void;
}) {
  const animationClass = props.direction === 'rtl' ? 'animate-marquee-rtl' : 'animate-marquee-ltr';

  const renderGroup = (isDuplicate: boolean) => (
    <div
      aria-hidden={isDuplicate ? 'true' : undefined}
      className="flex shrink-0 items-center gap-4 pr-4 md:gap-6 md:pr-6"
    >
      {props.slides.map((slide) => {
        const isVideo = slide.item.category === 'video' || Boolean(slide.item.videoUrl);

        return (
          <button
            key={`${isDuplicate ? 'dup' : 'orig'}-${slide.item.id}`}
            type="button"
            tabIndex={isDuplicate ? -1 : 0}
            aria-label={isDuplicate ? undefined : slide.item.title}
            onClick={() => {
              props.onSelect(slide.originalIndex);
            }}
            className="group/card relative block aspect-[16/10] w-[300px] shrink-0 cursor-pointer overflow-hidden bg-[#E5DEC9]/70 shadow-[0_14px_38px_rgba(13,45,64,0.09)] transition-shadow duration-500 hover:shadow-[0_22px_54px_rgba(13,45,64,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] sm:w-[400px] md:w-[500px] lg:w-[580px]"
          >
            {props.shouldMountImages ? (
              <Image
                src={slide.item.image}
                alt={isDuplicate ? '' : slide.item.title}
                fill
                loading="lazy"
                decoding="async"
                sizes="(max-width: 640px) 300px, (max-width: 1024px) 500px, 580px"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.04]"
              />
            ) : (
              <div className="h-full w-full animate-pulse bg-[#E5DEC9]/80" />
            )}

            {/* Video Play Medallion */}
            {isVideo && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/85 bg-[#0D2D40]/75 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 group-hover/card:scale-110 group-hover/card:border-[#B2D4CD] group-hover/card:bg-[#356963]/90">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="white"
                    aria-hidden="true"
                    className="ml-0.5"
                  >
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="relative w-full overflow-hidden">
      <div
        className={`flex w-max hover:[animation-play-state:paused] ${animationClass}`}
        style={{
          animationPlayState: props.isAnimating ? 'running' : 'paused',
        }}
      >
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}

/**
 * Dual counter-flowing lazy photographic carousels for the Gallery page:
 * top row glides continuously right-to-left, bottom row glides continuously left-to-right.
 * Images lazy-mount on viewport approach and GPU animations pause automatically when off-screen.
 * @param props Gallery items to distribute across both continuous tracks.
 * @returns Full-bleed dual counter-flowing photographic marquee section with lightbox preview.
 */
export function GalleryDualCarousel(props: { items: GalleryItem[] }) {
  const t = useTranslations('GalleryPage');
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [userMotionOverride, setUserMotionOverride] = useState<'paused' | 'playing' | null>(null);

  const hasEnteredViewport = useInViewport(sectionRef, {
    rootMargin: '280px',
    freezeOnceVisible: true,
  });
  const isCurrentlyVisible = useInViewport(sectionRef, {
    rootMargin: '120px',
  });

  if (props.items.length === 0) {
    return null;
  }

  const indexedItems: CarouselSlide[] = props.items.map((item, originalIndex) => ({
    item,
    originalIndex,
  }));

  const topRow = indexedItems.filter((_, idx) => idx % 2 === 0);
  const bottomRow = indexedItems.filter((_, idx) => idx % 2 === 1);
  const safeBottomRow = bottomRow.length > 0 ? bottomRow : [...topRow].toReversed();

  const isPausedByPreference =
    userMotionOverride === 'paused' || (userMotionOverride === null && prefersReducedMotion);
  const isAnimating = isCurrentlyVisible && selectedIndex === null && !isPausedByPreference;
  const selectedItem = selectedIndex === null ? null : (props.items[selectedIndex] ?? null);

  const handlePrev = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((selectedIndex - 1 + props.items.length) % props.items.length);
    }
  };

  const handleNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((selectedIndex + 1) % props.items.length);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label={t('hero_badge')}
      className="relative w-full overflow-hidden py-6 md:py-10"
    >
      {/* Subtle Apple HIG User Agency Control: Pause / Resume continuous ribbon motion */}
      <div className="mx-auto mb-4 flex w-full max-w-[1600px] justify-end px-6 md:mb-5 md:px-12">
        <button
          type="button"
          aria-pressed={isPausedByPreference}
          onClick={() => {
            setUserMotionOverride(isPausedByPreference ? 'playing' : 'paused');
          }}
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#0D2D40]/18 bg-[#F8F5EE]/90 px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#0D2D40] shadow-xs backdrop-blur-md transition-colors hover:border-[#356963] hover:text-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
        >
          {isPausedByPreference ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          )}
          <span>{isPausedByPreference ? t('carousel_play') : t('carousel_pause')}</span>
        </button>
      </div>

      {/* Dual Counter-Flowing Continuous Photographic Ribbons */}
      <div className="relative flex flex-col gap-4 md:gap-6">
        {/* Soft Side Edge Fades Blending Into Sand Canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#F0EBE1] to-transparent sm:w-16 md:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#F0EBE1] to-transparent sm:w-16 md:w-24"
        />

        {/* Top Row: Right -> Left */}
        <CarouselRowTrack
          slides={topRow}
          direction="rtl"
          shouldMountImages={hasEnteredViewport}
          isAnimating={isAnimating}
          onSelect={(idx) => {
            setSelectedIndex(idx);
          }}
        />

        {/* Bottom Row: Left -> Right */}
        <CarouselRowTrack
          slides={safeBottomRow}
          direction="ltr"
          shouldMountImages={hasEnteredViewport}
          isAnimating={isAnimating}
          onSelect={(idx) => {
            setSelectedIndex(idx);
          }}
        />
      </div>

      <GalleryLightbox
        item={selectedItem}
        onClose={() => {
          setSelectedIndex(null);
        }}
        onPrev={handlePrev}
        onNext={handleNext}
        currentIndex={selectedIndex ?? undefined}
        totalCount={props.items.length}
      />
    </section>
  );
}
