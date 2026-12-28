'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { UnitTypology } from '@/data/floorplans';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';
import { ArchitecturalBlueprint } from './ArchitecturalBlueprint';

const framePolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

type UnitDetailModalProps = {
  unit: UnitTypology | null;
  onClose: () => void;
};

export function UnitDetailModal(props: UnitDetailModalProps) {
  const t = useTranslations('FloorplansPage');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    if (props.unit) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          props.onClose();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      cleanup = () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    return cleanup;
  }, [props]);

  return (
    <AnimatePresence>
      {props.unit && (
        <motion.div
          key="unit-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#0D2D40]/90 p-4 backdrop-blur-xl select-none md:p-8"
          onClick={props.onClose}
        >
          <motion.dialog
            open
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => {
              e.stopPropagation();
            }}
            style={{ clipPath: framePolygon }}
            aria-modal="true"
            aria-label={props.unit.name}
            className="relative m-0 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-y-auto border border-[#B2D4CD]/35 bg-[#0D2D40] p-0 text-[#F0EBE1] shadow-2xl"
          >
            {/* Header with Close */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/12 bg-[#0D2D40]/95 px-6 py-4 backdrop-blur-md md:px-8">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-[#B2D4CD]/40 bg-[#B2D4CD]/12 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-[#B2D4CD] uppercase">
                  {props.unit.code}
                </span>
                <span
                  className={`text-base font-normal uppercase sm:text-xl ${playfair.className}`}
                >
                  {props.unit.name}
                </span>
              </div>

              <button
                type="button"
                aria-label={t('modal_close')}
                onClick={props.onClose}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 transition-all hover:rotate-90 hover:border-[#B2D4CD] hover:bg-white/10"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Modal Body: 2 Columns */}
            <div className="grid grid-cols-1 gap-8 p-6 md:p-8 lg:grid-cols-12">
              {/* Left Column: Visual Plan (2D CAD vs 3D Perspective toggle) */}
              <div className="flex flex-col lg:col-span-7">
                {/* 2D / 3D Toggle */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-bold tracking-[0.16em] text-[#B2D4CD] uppercase ${inter.className}`}
                  >
                    {viewMode === '3d' ? t('view_mode_3d_label') : t('view_mode_2d_label')}
                  </span>
                  <div className="flex rounded-full border border-white/20 bg-white/8 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('3d');
                      }}
                      className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-bold tracking-wider uppercase transition-all ${
                        viewMode === '3d'
                          ? 'bg-[#B2D4CD] text-[#0D2D40]'
                          : 'text-[#F0EBE1]/80 hover:text-white'
                      }`}
                    >
                      {t('toggle_3d')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('2d');
                      }}
                      className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-bold tracking-wider uppercase transition-all ${
                        viewMode === '2d'
                          ? 'bg-[#B2D4CD] text-[#0D2D40]'
                          : 'text-[#F0EBE1]/80 hover:text-white'
                      }`}
                    >
                      {t('toggle_2d')}
                    </button>
                  </div>
                </div>

                {/* Plan Visual Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#B2D4CD]/25 bg-[#0A2232]">
                  {viewMode === '2d' ? (
                    <ArchitecturalBlueprint
                      bedrooms={props.unit.bedrooms}
                      area={props.unit.netArea}
                      balconyArea={props.unit.balconyArea}
                      unitCode={props.unit.code}
                      typology={props.unit.id}
                      theme="dark"
                      ariaLabel={`${props.unit.name} 2D CAD`}
                    />
                  ) : (
                    <Image
                      src={props.unit.plan3DImage}
                      alt={props.unit.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute right-3 bottom-3 rounded-full bg-[#0D2D40]/85 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#B2D4CD] uppercase backdrop-blur-md">
                    {props.unit.facing}
                  </div>
                </div>
              </div>

              {/* Right Column: Key Technical Specs & Features */}
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p
                    className={`text-xs leading-relaxed text-[#F0EBE1]/85 md:text-sm ${inter.className}`}
                  >
                    {props.unit.description}
                  </p>

                  {/* Specs Grid */}
                  <div className="mt-6 grid grid-cols-2 gap-3 border-y border-white/12 py-5">
                    <div>
                      <span
                        className={`block text-[11px] tracking-wider text-[#F0EBE1]/70 uppercase ${inter.className}`}
                      >
                        {t('spec_gross_area')}
                      </span>
                      <span className={`text-lg font-normal text-white ${playfair.className}`}>
                        {props.unit.grossArea} m²
                      </span>
                    </div>
                    <div>
                      <span
                        className={`block text-[11px] tracking-wider text-[#F0EBE1]/70 uppercase ${inter.className}`}
                      >
                        {t('spec_net_area')}
                      </span>
                      <span className={`text-lg font-normal text-white ${playfair.className}`}>
                        {props.unit.netArea} m²
                      </span>
                    </div>
                    <div>
                      <span
                        className={`block text-[11px] tracking-wider text-[#F0EBE1]/70 uppercase ${inter.className}`}
                      >
                        {t('spec_balcony_area')}
                      </span>
                      <span className={`text-lg font-normal text-[#B2D4CD] ${playfair.className}`}>
                        {props.unit.balconyArea} m²
                      </span>
                    </div>
                    <div>
                      <span
                        className={`block text-[11px] tracking-wider text-[#F0EBE1]/70 uppercase ${inter.className}`}
                      >
                        {t('spec_ceiling')}
                      </span>
                      <span className={`text-lg font-normal text-white ${playfair.className}`}>
                        {props.unit.ceilingHeight}
                      </span>
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="mt-6">
                    <span
                      className={`block text-[11px] font-bold tracking-[0.16em] text-[#B2D4CD] uppercase ${inter.className}`}
                    >
                      {t('spec_handover_standard')}
                    </span>
                    <ul className="mt-3 space-y-2">
                      {props.unit.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-[#F0EBE1]/85"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B2D4CD]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Consultation CTA */}
                <div className="mt-8 pt-4">
                  <Link
                    href="/contact"
                    onClick={props.onClose}
                    className="flex min-h-[48px] w-full items-center justify-center rounded-lg border border-[#B2D4CD] bg-[#B2D4CD] py-3 text-xs font-bold tracking-[0.18em] text-[#0D2D40] uppercase shadow-md transition-all hover:bg-white"
                  >
                    {t('btn_inquire_unit')}
                  </Link>
                </div>
              </div>
            </div>
          </motion.dialog>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
