'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useState } from 'react';
import type { GalleryCategory, GalleryItem } from '@/data/gallery';
import { inter, playfair } from '@/utils/Fonts';
import { GalleryFilter } from './GalleryFilter';
import { GalleryLightbox } from './GalleryLightbox';

const cardPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

function getAspectRatioClass(isFeatured: boolean, aspectRatio: GalleryItem['aspectRatio']) {
  if (isFeatured) {
    return 'aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/9]';
  }
  if (aspectRatio === 'tall') {
    return 'aspect-[3/4]';
  }
  if (aspectRatio === 'square') {
    return 'aspect-square';
  }
  return 'aspect-[16/10]';
}

export function GalleryGrid(props: { items: GalleryItem[] }) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);

  const filteredItems =
    activeCategory === 'all'
      ? props.items
      : props.items.filter((item) => item.category === activeCategory);

  const counts: Record<GalleryCategory, number> = {
    all: props.items.length,
    architecture: props.items.filter((i) => i.category === 'architecture').length,
    interior: props.items.filter((i) => i.category === 'interior').length,
    amenities: props.items.filter((i) => i.category === 'amenities').length,
    lifestyle: props.items.filter((i) => i.category === 'lifestyle').length,
    video: props.items.filter((i) => i.category === 'video').length,
  };

  const selectedItem =
    selectedItemIndex === null ? null : (filteredItems[selectedItemIndex] ?? null);

  const handlePrev = () => {
    if (selectedItemIndex !== null) {
      setSelectedItemIndex((selectedItemIndex - 1 + filteredItems.length) % filteredItems.length);
    }
  };

  const handleNext = () => {
    if (selectedItemIndex !== null) {
      setSelectedItemIndex((selectedItemIndex + 1) % filteredItems.length);
    }
  };

  return (
    <div className="relative w-full pb-24 md:pb-36">
      {/* Category Filter Tabs */}
      <GalleryFilter
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
        }}
        counts={counts}
      />

      {/* Gallery Staggered Grid */}
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 md:px-12">
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3"
        >
          {filteredItems.map((item, index) => {
            const isFeatured = item.featured && index === 0;
            const isVideo = item.category === 'video' || Boolean(item.videoUrl);

            return (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className={`group relative cursor-pointer overflow-hidden ${
                  isFeatured ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
                onClick={() => {
                  setSelectedItemIndex(index);
                }}
              >
                {/* Gold Outer Border with Chamfered Wave Mask */}
                <div
                  className="bg-[#D6D3C8] p-[1px] transition-colors duration-500 group-hover:bg-[#8B7043]"
                  style={{ clipPath: cardPolygon }}
                >
                  <div
                    className="relative overflow-hidden bg-[#151926]"
                    style={{ clipPath: cardPolygon }}
                  >
                    {/* Aspect Ratio Container */}
                    <div
                      className={`relative w-full overflow-hidden ${getAspectRatioClass(
                        Boolean(isFeatured),
                        item.aspectRatio,
                      )}`}
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />

                      {/* Consistent Text Scrim for High-Contrast Captions */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(0, 0, 0, 0.82) 0%, rgba(0, 0, 0, 0.28) 42%, rgba(0, 0, 0, 0) 70%)',
                        }}
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300 group-hover:opacity-95"
                      />

                      {/* Category Badge Top Left */}
                      <div className="absolute top-4 left-4 z-10">
                        <span
                          className={`rounded-full border border-white/20 bg-[#151926]/80 px-3 py-1 text-[8px] font-bold tracking-[0.2em] text-[#E0AC87] uppercase backdrop-blur-md md:text-[9px] ${inter.className}`}
                        >
                          {item.categoryLabel}
                        </span>
                      </div>

                      {/* Prominent Centered Video Play Indicator */}
                      {isVideo && (
                        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                          <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/85 bg-[#0D2D40]/72 shadow-[0_12px_32px_rgba(0,0,0,0.48)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#E0AC87] group-hover:bg-[#8B7043]/90">
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 animate-ping rounded-full border border-white/40 opacity-45"
                            />
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="white"
                              aria-hidden="true"
                              className="relative z-10 ml-1 drop-shadow-sm"
                            >
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                          </div>
                        </div>
                      )}

                      {/* Title & Location Bottom Caption */}
                      <div className="absolute right-4 bottom-4 left-4 z-10 transform transition-transform duration-300 group-hover:-translate-y-1">
                        <span
                          className={`block text-[9px] font-bold tracking-[0.2em] text-[#E0AC87] uppercase [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] md:text-[10px] ${inter.className}`}
                        >
                          {item.location}
                        </span>
                        <h3
                          className={`mt-1 text-lg font-normal text-white uppercase [text-shadow:0_2px_12px_rgba(0,0,0,0.65)] sm:text-xl md:text-2xl ${playfair.className}`}
                        >
                          {item.title}
                        </h3>
                        <p
                          className={`mt-1 line-clamp-2 text-xs text-white/85 opacity-0 transition-opacity duration-300 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] group-hover:opacity-100 ${inter.className}`}
                        >
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Cinematic Fullscreen Lightbox Modal */}
      <GalleryLightbox
        item={selectedItem}
        onClose={() => {
          setSelectedItemIndex(null);
        }}
        onPrev={handlePrev}
        onNext={handleNext}
        currentIndex={selectedItemIndex ?? undefined}
        totalCount={filteredItems.length}
      />
    </div>
  );
}
