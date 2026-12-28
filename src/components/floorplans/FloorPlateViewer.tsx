'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import type { FloorLevel, UnitTypology } from '@/data/floorplans';
import { inter, playfair } from '@/utils/Fonts';
import { FloorLevelSelector } from './FloorLevelSelector';
import { UnitDetailModal } from './UnitDetailModal';

const platePolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

type FloorPlateViewerProps = {
  levels: FloorLevel[];
  units: UnitTypology[];
};

export function FloorPlateViewer(props: FloorPlateViewerProps) {
  const t = useTranslations('FloorplansPage');
  const [selectedLevelId, setSelectedLevelId] = useState<string>(
    props.levels[2]?.id ?? props.levels[0]?.id ?? 'floor-typical-low',
  );
  const [inspectedUnit, setInspectedUnit] = useState<UnitTypology | null>(null);

  const activeIndex = Math.max(
    0,
    props.levels.findIndex((lvl) => lvl.id === selectedLevelId),
  );
  const activeLevel = props.levels[activeIndex] ?? props.levels[0];

  if (!activeLevel) {
    return null;
  }

  const handleStepLevel = (delta: -1 | 1) => {
    const nextIndex = Math.max(0, Math.min(props.levels.length - 1, activeIndex + delta));
    const target = props.levels[nextIndex];
    if (target) {
      setSelectedLevelId(target.id);
    }
  };

  // Units available on this level
  const availableUnits = props.units.filter((unit) => activeLevel.unitIds.includes(unit.id));

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1400px] px-6 py-10 md:px-12 md:py-24">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Floor Level Stepper (Horizontal rail on mobile, vertical sticky stepper on desktop) */}
        <div className="lg:col-span-4">
          <div className="flex flex-col lg:sticky lg:top-28">
            <span
              className={`mb-1.5 text-[11px] font-bold tracking-[0.2em] text-[#356963] uppercase ${inter.className}`}
            >
              {t('section_levels_badge')}
            </span>
            <div className="mb-4 flex items-center justify-between gap-3 lg:mb-6">
              <h2
                className={`text-2xl font-normal text-[#0D2D40] uppercase md:text-3xl ${playfair.className}`}
              >
                {t('section_levels_title')}
              </h2>

              {/* Mobile Quick Floor Step Controls */}
              <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
                <span
                  className={`mr-1 text-[10px] font-semibold tracking-[0.12em] text-[#0D2D40]/70 tabular-nums ${inter.className}`}
                >
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(props.levels.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => {
                    handleStepLevel(-1);
                  }}
                  aria-label="Previous floor"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0D2D40]/20 bg-[#F8F5EE] text-[#0D2D40] transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                      d="M7.5 2.5L4 6L7.5 9.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  disabled={activeIndex === props.levels.length - 1}
                  onClick={() => {
                    handleStepLevel(1);
                  }}
                  aria-label="Next floor"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0D2D40]/20 bg-[#F8F5EE] text-[#0D2D40] transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                      d="M4.5 2.5L8 6L4.5 9.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Stepper list */}
            <FloorLevelSelector
              levels={props.levels}
              selectedLevelId={selectedLevelId}
              onSelectLevel={(id) => {
                setSelectedLevelId(id);
              }}
            />
          </div>
        </div>

        {/* Right Column: Master Floor Plate Display & Available Units (8 cols) */}
        <div className="lg:col-span-8">
          <motion.div
            key={activeLevel.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col"
          >
            {/* Level Card Outer */}
            <div className="bg-[#0D2D40]/14 p-[1px] shadow-xl" style={{ clipPath: platePolygon }}>
              <div className="bg-[#F8F5EE] p-6 sm:p-8 md:p-10" style={{ clipPath: platePolygon }}>
                {/* Level Title and Zone Badge */}
                <div className="flex flex-col justify-between gap-3 border-b border-[#0D2D40]/12 pb-6 sm:flex-row sm:items-center">
                  <div>
                    <span
                      className={`text-[11px] font-bold tracking-[0.18em] text-[#356963] uppercase ${inter.className}`}
                    >
                      {activeLevel.range} • {t('elevation_prefix')} +{activeLevel.elevationMeters}m
                    </span>
                    <h3
                      className={`mt-1 text-2xl font-normal text-[#0D2D40] uppercase md:text-3xl ${playfair.className}`}
                    >
                      {activeLevel.name}
                    </h3>
                  </div>

                  <span className="self-start rounded-full border border-[#356963]/35 bg-[#B2D4CD]/25 px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#356963] uppercase sm:self-auto">
                    {activeLevel.zoneLabel}
                  </span>
                </div>

                {/* Level Description */}
                <p
                  className={`mt-4 text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm ${inter.className}`}
                >
                  {activeLevel.description}
                </p>

                {/* Floor Plate Architectural Image */}
                <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#0D2D40]/14 bg-[#0D2D40]">
                  <Image
                    src={activeLevel.floorPlateImage}
                    alt={activeLevel.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 65vw"
                    className="object-cover opacity-90 transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2D40]/85 via-transparent to-transparent" />

                  {/* Orientations badge */}
                  <div className="absolute right-4 bottom-4 left-4 z-10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {activeLevel.viewOrientations.map((orientation, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-[#0D2D40]/75 px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-md"
                        >
                          {orientation}
                        </span>
                      ))}
                    </div>

                    <span className="text-[11px] font-semibold tracking-wider text-[#B2D4CD] uppercase">
                      {t('ceiling_short')}: {activeLevel.ceilingHeight}
                    </span>
                  </div>
                </div>

                {/* Floor Key Highlights */}
                <div className="mt-8 border-t border-[#0D2D40]/12 pt-6">
                  <h4
                    className={`text-xs font-bold tracking-[0.18em] text-[#356963] uppercase ${inter.className}`}
                  >
                    {t('highlights_label')}
                  </h4>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {activeLevel.highlights.map((highlight, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 text-xs text-[#0D2D40]/85 sm:text-[13px]"
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#356963]" />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Available Unit Typologies Section */}
                {availableUnits.length > 0 && (
                  <div className="mt-10 border-t border-[#0D2D40]/12 pt-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h4
                        className={`text-sm font-bold tracking-[0.18em] text-[#0D2D40] uppercase ${inter.className}`}
                      >
                        {t('units_on_level_title')} ({availableUnits.length})
                      </h4>
                      <span className="text-[11px] font-semibold tracking-wider text-[#356963] uppercase">
                        {t('click_unit_prompt')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
                      {availableUnits.map((unit) => (
                        <button
                          key={unit.id}
                          type="button"
                          aria-label={`${unit.code} - ${unit.name}`}
                          onClick={() => {
                            setInspectedUnit(unit);
                          }}
                          className="group relative w-full cursor-pointer overflow-hidden rounded-xl border border-[#0D2D40]/15 bg-white p-5 text-left transition-all duration-300 hover:border-[#356963] hover:shadow-lg"
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-full bg-[#B2D4CD]/30 px-3 py-0.5 text-[11px] font-bold text-[#356963]">
                              {unit.code}
                            </span>
                            <span className="text-xs font-semibold text-[#0D2D40]">
                              {unit.grossArea} m²
                            </span>
                          </div>

                          <h5
                            className={`mt-2 text-base font-normal text-[#0D2D40] uppercase transition-colors group-hover:text-[#356963] ${playfair.className}`}
                          >
                            {unit.name}
                          </h5>

                          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#0D2D40]/75">
                            <span>{t('bedrooms_count', { count: unit.bedrooms })}</span>
                            <span>•</span>
                            <span>{t('bathrooms_count', { count: unit.bathrooms })}</span>
                            <span>•</span>
                            <span>
                              {t('balcony_prefix')} {unit.balconyArea}m²
                            </span>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-[#0D2D40]/12 pt-3 text-[11px] font-bold tracking-wider text-[#356963] uppercase">
                            <span>{t('view_plan_button')}</span>
                            <span className="transition-transform group-hover:translate-x-1">
                              →
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Interactive Unit Detail Modal */}
      <UnitDetailModal
        unit={inspectedUnit}
        onClose={() => {
          setInspectedUnit(null);
        }}
      />
    </section>
  );
}
