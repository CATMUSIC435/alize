'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import type { FloorLevel } from '@/data/floorplans';
import { inter, playfair } from '@/utils/Fonts';

const buttonPolygon =
  'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)';

type FloorLevelSelectorProps = {
  levels: FloorLevel[];
  selectedLevelId: string;
  onSelectLevel: (levelId: string) => void;
};

export function FloorLevelSelector(props: FloorLevelSelectorProps) {
  const t = useTranslations('FloorplansPage');
  const railRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const centerMobileCard = (levelId: string, behavior: ScrollBehavior = 'smooth') => {
    const rail = railRef.current;
    const item = itemRefs.current.get(levelId);
    if (!rail || !item || rail.scrollWidth <= rail.clientWidth) {
      return;
    }
    const targetLeft = item.offsetLeft - (rail.clientWidth - item.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior });
  };

  useEffect(() => {
    centerMobileCard(props.selectedLevelId, 'smooth');
  }, [props.selectedLevelId]);

  return (
    <div
      ref={railRef}
      data-lenis-prevent="true"
      className="-mx-6 flex snap-x snap-mandatory [scrollbar-width:none] gap-2.5 overflow-x-auto scroll-smooth px-6 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:space-y-2.5 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {props.levels.map((level) => {
        const isSelected = props.selectedLevelId === level.id;

        return (
          <button
            key={level.id}
            ref={(node) => {
              if (node) {
                itemRefs.current.set(level.id, node);
              } else {
                itemRefs.current.delete(level.id);
              }
            }}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${level.range} — ${level.name}`}
            onClick={() => {
              props.onSelectLevel(level.id);
              centerMobileCard(level.id);
            }}
            style={{ clipPath: buttonPolygon }}
            className={`group relative flex min-h-[72px] w-[74vw] max-w-[270px] shrink-0 cursor-pointer snap-center items-center justify-between p-3.5 text-left transition-all duration-300 lg:w-full lg:max-w-none lg:p-4 ${
              isSelected
                ? 'border border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1] shadow-md'
                : 'border border-[#0D2D40]/14 bg-[#F8F5EE]/85 text-[#0D2D40] hover:border-[#356963]/55 hover:bg-white'
            }`}
          >
            {/* Left: Floor Range & Name */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`text-xs font-bold tracking-wider whitespace-nowrap uppercase transition-colors md:text-sm ${
                    isSelected ? 'text-[#B2D4CD]' : 'text-[#356963]'
                  } ${inter.className}`}
                >
                  {level.range}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold tracking-wider uppercase lg:text-[10px] ${
                    isSelected
                      ? 'bg-white/12 text-[#F0EBE1]/85'
                      : 'bg-[#0D2D40]/8 text-[#0D2D40]/75'
                  }`}
                >
                  {level.zoneLabel}
                </span>
              </div>
              <span
                className={`mt-1.5 line-clamp-2 text-[13px] leading-snug font-normal uppercase lg:line-clamp-none lg:text-base ${playfair.className} ${
                  isSelected ? 'text-[#F0EBE1]' : 'text-[#0D2D40]'
                }`}
              >
                {level.name}
              </span>
            </div>

            {/* Right: Elevation badge */}
            <div className="shrink-0 pl-2.5 text-right lg:pl-3">
              <span
                className={`block text-[11px] font-semibold tracking-wider uppercase ${
                  isSelected ? 'text-[#B2D4CD]' : 'text-[#356963]'
                } ${inter.className}`}
              >
                +{level.elevationMeters}m
              </span>
              <span
                className={`text-[10.5px] tracking-wide whitespace-nowrap lg:text-[11px] ${
                  isSelected ? 'text-[#F0EBE1]/75' : 'text-[#0D2D40]/70'
                }`}
              >
                {level.unitsCount > 0
                  ? t('units_per_floor', { count: level.unitsCount })
                  : t('amenities_floor')}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
