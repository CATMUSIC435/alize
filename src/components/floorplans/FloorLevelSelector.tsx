'use client';

import { useTranslations } from 'next-intl';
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
  return (
    <div className="flex w-full flex-col space-y-2.5">
      {props.levels.map((level) => {
        const isSelected = props.selectedLevelId === level.id;

        return (
          <button
            key={level.id}
            type="button"
            onClick={() => {
              props.onSelectLevel(level.id);
            }}
            style={{ clipPath: buttonPolygon }}
            className={`group relative flex min-h-[72px] w-full cursor-pointer items-center justify-between p-4 text-left transition-all duration-300 ${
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
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
                    isSelected
                      ? 'bg-white/12 text-[#F0EBE1]/85'
                      : 'bg-[#0D2D40]/8 text-[#0D2D40]/75'
                  }`}
                >
                  {level.zoneLabel}
                </span>
              </div>
              <span
                className={`mt-1.5 text-sm leading-snug font-normal uppercase md:text-base ${playfair.className} ${
                  isSelected ? 'text-[#F0EBE1]' : 'text-[#0D2D40]'
                }`}
              >
                {level.name}
              </span>
            </div>

            {/* Right: Elevation badge */}
            <div className="shrink-0 pl-3 text-right">
              <span
                className={`block text-[11px] font-semibold tracking-wider uppercase ${
                  isSelected ? 'text-[#B2D4CD]' : 'text-[#356963]'
                } ${inter.className}`}
              >
                +{level.elevationMeters}m
              </span>
              <span
                className={`text-[11px] tracking-wide ${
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
