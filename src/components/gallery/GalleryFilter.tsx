'use client';

import { useTranslations } from 'next-intl';
import type { GalleryCategory } from '@/data/gallery';
import { inter } from '@/utils/Fonts';

const tabPolygon =
  'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)';

type GalleryFilterProps = {
  activeCategory: GalleryCategory;
  onSelectCategory: (category: GalleryCategory) => void;
  counts: Record<GalleryCategory, number>;
};

export function GalleryFilter(props: GalleryFilterProps) {
  const t = useTranslations('GalleryPage');

  const categories: {
    id: GalleryCategory;
    label: string;
  }[] = [
    { id: 'all', label: t('tab_all') },
    { id: 'architecture', label: t('tab_architecture') },
    { id: 'interior', label: t('tab_interior') },
    { id: 'amenities', label: t('tab_amenities') },
    { id: 'lifestyle', label: t('tab_lifestyle') },
    { id: 'video', label: t('tab_video') },
  ];

  return (
    <div className="relative z-20 mx-auto w-full max-w-[1400px] px-4 pt-8 pb-6 sm:px-6 md:px-12 md:pt-16 md:pb-8">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:flex md:flex-wrap md:items-center md:justify-center md:gap-4">
        {categories.map((cat) => {
          const isActive = props.activeCategory === cat.id;
          const count = props.counts[cat.id] ?? 0;

          return (
            <button
              key={cat.id}
              type="button"
              aria-label={`${cat.label} (${count})`}
              onClick={() => {
                props.onSelectCategory(cat.id);
              }}
              style={{ clipPath: tabPolygon }}
              className={`group relative flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 md:w-auto md:justify-center md:gap-2.5 md:px-6 md:py-3 ${
                isActive
                  ? 'border border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1] shadow-lg shadow-[#0D2D40]/18'
                  : 'border border-[#0D2D40]/15 bg-[#F8F5EE]/85 text-[#0D2D40]/75 hover:-translate-y-0.5 hover:border-[#4D9694]/65 hover:bg-white hover:text-[#0D2D40]'
              }`}
            >
              <span
                className={`text-left text-[10px] leading-tight font-bold tracking-[0.06em] uppercase transition-colors sm:tracking-[0.1em] md:text-xs md:tracking-[0.16em] ${inter.className} ${
                  isActive ? 'text-[#F0EBE1]' : 'text-[#0D2D40]'
                }`}
              >
                {cat.label}
              </span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold transition-colors ${
                  isActive ? 'bg-[#B2D4CD]/22 text-[#B2D4CD]' : 'bg-[#0D2D40]/8 text-[#0D2D40]/60'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
