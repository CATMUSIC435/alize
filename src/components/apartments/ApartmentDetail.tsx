'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { ArchitecturalBlueprint } from '@/components/floorplans/ArchitecturalBlueprint';
import type { ApartmentData } from '@/data/apartments';
import { formatApartmentFloor } from '@/data/apartments';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

export function ApartmentDetail(props: { data: ApartmentData }) {
  const t = useTranslations('Index');
  const tMenu = useTranslations('Menu');
  const tApt = useTranslations('ApartmentDetailPage');
  const tAlt = useTranslations('MediaAlt');
  const [activeTab, setActiveTab] = useState<'info' | 'benefits'>('info');

  const getTypologyLabel = (typ: string) => {
    switch (typ) {
      case 'GROUND_FLOOR_BASEMENT': {
        return t('ground_floor_basement');
      }
      case 'FIRST_FLOOR': {
        return t('first_floor');
      }
      case 'PENTHOUSE': {
        return t('penthouse');
      }
      default: {
        return typ;
      }
    }
  };

  const floorLabel = formatApartmentFloor({
    floor: props.data.floor,
    formatNumberedFloor: (f) => t('floor_label', { floor: f }),
    penthouseLabel: t('floor_penthouse'),
    groundLabel: t('floor_ground'),
  });

  return (
    <article className="bg-textured-sand min-h-screen pt-28 text-[#0D2D40] md:pt-36">
      <div className="mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-12">
        {/* Top Breadcrumb & Project Tagline */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#0D2D40]/12 pb-6 md:flex-row md:items-center">
          <nav
            aria-label="Breadcrumb"
            className={`flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
          >
            <Link href="/" className="transition-colors hover:text-[#356963]">
              {tMenu('home')}
            </Link>
            <span>/</span>
            <Link href="/apartments" className="transition-colors hover:text-[#356963]">
              {t('select_apartment')}
            </Link>
            <span>/</span>
            <span className="text-[#356963]">NO. {props.data.number}</span>
          </nav>

          <span
            className={`text-[11px] font-bold tracking-[0.18em] text-[#356963] uppercase ${inter.className}`}
          >
            {tApt('project_tagline')}
          </span>
        </div>

        {/* 2-COLUMN LAYOUT: MEDIA ON LEFT (60%), DETAILS STICKY ON RIGHT (40%) */}
        <div className="flex flex-col gap-12 lg:flex-row xl:gap-20">
          {/* LEFT COLUMN - SCROLLABLE MEDIA & GALLERY (60-65%) */}
          <div className="flex w-full flex-col gap-10 lg:w-[58%] xl:w-[62%]">
            {/* Primary Floor Plan Card */}
            <div className="flex flex-col">
              <div className="mb-4 flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold tracking-[0.18em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                >
                  {tApt('floorplan_title')}
                </span>
                <span
                  className={`text-[11px] font-semibold tracking-[0.16em] text-[#356963] uppercase ${inter.className}`}
                >
                  {tApt('floorplan_scale')}
                </span>
              </div>

              <div className="w-full drop-shadow-md filter">
                <div className="bg-[#0D2D40]/14 p-[1px]" style={{ clipPath: clipPathPolygon }}>
                  <div
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8F5EE] p-4 md:aspect-[16/10] md:p-8"
                    style={{ clipPath: clipPathPolygon }}
                  >
                    <div className="relative h-full w-full">
                      <ArchitecturalBlueprint
                        bedrooms={props.data.bedrooms}
                        area={props.data.area}
                        balconyArea={props.data.terrace}
                        unitCode={`NO. ${props.data.number}`}
                        typology={props.data.typology}
                        floorLabel={floorLabel}
                        theme="light"
                        ariaLabel={tAlt('apartment_floorplan', { number: props.data.number })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Gallery Images */}
            {props.data.gallery && props.data.gallery.length > 0 && (
              <div className="flex flex-col gap-8 md:gap-12">
                <div className="flex items-center gap-4 border-t border-[#0D2D40]/12 pt-8">
                  <span
                    className={`text-[11px] font-bold tracking-[0.18em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                  >
                    {tApt('gallery_title')}
                  </span>
                  <div className="h-[1px] flex-1 bg-[#0D2D40]/12" />
                </div>

                {props.data.gallery.map((img, idx) => (
                  <div
                    key={idx}
                    className="group relative aspect-[16/10] w-full overflow-hidden drop-shadow-md filter"
                    style={{ clipPath: clipPathPolygon }}
                  >
                    <Image
                      src={img}
                      alt={tAlt('apartment_perspective', {
                        number: props.data.number,
                        index: idx + 1,
                      })}
                      fill
                      sizes="(max-width: 1024px) 100vw, 62vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D2D40]/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="absolute bottom-4 left-6 text-[11px] font-bold tracking-[0.18em] text-white uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {tApt('perspective_prefix')} 0{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN - CLEAN SPECIFICATIONS & ACTIONS (STAYS ON RIGHT, NO FLYING ANIMATION) */}
          <aside
            aria-label="Apartment Specifications"
            className="relative w-full lg:w-[42%] xl:w-[38%]"
          >
            <div className="flex flex-col space-y-6 lg:sticky lg:top-24">
              {/* PRIMARY RESIDENCE IDENTIFIER CARD */}
              <div className="w-full drop-shadow-md filter">
                <div className="bg-[#0D2D40]/14 p-[1px]" style={{ clipPath: clipPathPolygon }}>
                  <div
                    className="flex flex-col bg-[#F8F5EE] p-6 sm:p-8"
                    style={{ clipPath: clipPathPolygon }}
                  >
                    {/* Header Row */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#0D2D40]/12 pb-3.5">
                      <span
                        className={`text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase ${inter.className}`}
                      >
                        {tApt('limited_collection')}
                      </span>
                      <span
                        className={`text-[11px] font-medium tracking-[0.14em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                      >
                        {t('block')} {props.data.block} • {floorLabel}
                      </span>
                    </div>

                    {/* Big Bold Title */}
                    <h1
                      className={`text-5xl leading-[1.06] font-normal tracking-tight text-[#0D2D40] uppercase sm:text-6xl xl:text-[72px] ${playfair.className}`}
                    >
                      NO. {props.data.number}
                    </h1>

                    {/* Subtitle / Typology & Completion */}
                    <div
                      className={`mt-4 flex flex-col gap-1 text-[11px] font-bold tracking-[0.16em] uppercase sm:text-xs ${inter.className}`}
                    >
                      <p className="text-[#0D2D40]">{getTypologyLabel(props.data.typology)}</p>
                      <p className="text-[#0D2D40]/75">
                        {t('completion')}: {props.data.completion}
                      </p>
                    </div>

                    {/* KEY SPECS GRID */}
                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#0D2D40]/12 pt-5">
                      {/* Bedrooms */}
                      <div className="flex flex-col">
                        <span
                          className={`mb-1 text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {t('bedrooms')}
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`text-3xl text-[#0D2D40] md:text-4xl ${playfair.className}`}
                          >
                            {props.data.bedrooms}
                          </span>
                          <span
                            className={`text-[11px] font-bold tracking-[0.12em] text-[#356963] uppercase ${inter.className}`}
                          >
                            {t('bed')}
                          </span>
                        </div>
                      </div>

                      {/* Interior Area */}
                      <div className="flex flex-col">
                        <span
                          className={`mb-1 text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {t('interior_area')}
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`text-3xl text-[#0D2D40] md:text-4xl ${playfair.className}`}
                          >
                            {props.data.area}
                          </span>
                          <span
                            className={`text-[11px] font-bold tracking-[0.12em] text-[#356963] uppercase ${inter.className}`}
                          >
                            M²
                          </span>
                        </div>
                      </div>

                      {/* Terrace (if any) */}
                      {props.data.terrace && (
                        <div className="flex flex-col">
                          <span
                            className={`mb-1 text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                          >
                            {t('terrace')}
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span
                              className={`text-2xl text-[#0D2D40] md:text-3xl ${playfair.className}`}
                            >
                              {props.data.terrace}
                            </span>
                            <span
                              className={`text-[11px] font-bold tracking-[0.12em] text-[#356963] uppercase ${inter.className}`}
                            >
                              M²
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Garden (if any) */}
                      {props.data.garden && (
                        <div className="flex flex-col">
                          <span
                            className={`mb-1 text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                          >
                            {t('garden')}
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span
                              className={`text-2xl text-[#0D2D40] md:text-3xl ${playfair.className}`}
                            >
                              {props.data.garden}
                            </span>
                            <span
                              className={`text-[11px] font-bold tracking-[0.12em] text-[#356963] uppercase ${inter.className}`}
                            >
                              M²
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* PRIMARY ACTION BUTTONS (elevated above the fold on desktop sticky card) */}
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <a
                        href="#contact"
                        className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-[#0D2D40] bg-[#0D2D40] px-5 py-3.5 text-center text-[11px] font-bold tracking-[0.18em] text-[#F0EBE1] uppercase transition-all duration-300 hover:border-[#356963] hover:bg-[#356963] sm:text-xs ${inter.className}`}
                      >
                        {t('submit_request')}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          window.print();
                        }}
                        className={`group flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#356963]/55 bg-white px-5 py-3.5 text-[11px] font-bold tracking-[0.18em] text-[#0D2D40] uppercase shadow-sm transition-all duration-300 hover:border-[#356963] hover:bg-[#356963] hover:text-[#F0EBE1] active:scale-[0.98] sm:text-xs ${inter.className}`}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="shrink-0 text-[#356963] transition-all duration-300 group-hover:translate-y-0.5 group-hover:text-[#F0EBE1]"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        <span>{t('pdf')}</span>
                      </button>
                    </div>

                    {/* TABS: THÔNG TIN & TIỆN ÍCH */}
                    <div className="mt-6 flex flex-col border-t border-[#0D2D40]/12 pt-4">
                      <div className="mb-3 flex gap-6 border-b border-[#0D2D40]/12">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('info');
                          }}
                          className={`inline-flex min-h-[44px] cursor-pointer items-center text-[11px] font-bold tracking-[0.16em] uppercase transition-colors sm:text-xs ${
                            activeTab === 'info'
                              ? '-mb-px border-b-2 border-[#356963] text-[#356963]'
                              : 'text-[#0D2D40]/70 hover:text-[#0D2D40]'
                          } ${inter.className}`}
                        >
                          {t('info')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('benefits');
                          }}
                          className={`inline-flex min-h-[44px] cursor-pointer items-center text-[11px] font-bold tracking-[0.16em] uppercase transition-colors sm:text-xs ${
                            activeTab === 'benefits'
                              ? '-mb-px border-b-2 border-[#356963] text-[#356963]'
                              : 'text-[#0D2D40]/70 hover:text-[#0D2D40]'
                          } ${inter.className}`}
                        >
                          {t('benefits')}
                        </button>
                      </div>

                      <div className="min-h-[96px] pt-2">
                        <AnimatePresence mode="wait">
                          {activeTab === 'info' && (
                            <motion.p
                              key="info"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.2 }}
                              className={`text-left text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm ${inter.className}`}
                            >
                              {props.data.description ?? '-'}
                            </motion.p>
                          )}
                          {activeTab === 'benefits' && (
                            <motion.div
                              key="benefits"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-wrap justify-start gap-2 text-left"
                            >
                              {Array.isArray(props.data.benefits) ? (
                                props.data.benefits.map((benefit, idx) => (
                                  <span
                                    key={idx}
                                    className={`rounded-full border border-[#0D2D40]/18 bg-white/75 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#0D2D40] uppercase transition-colors hover:border-[#356963] hover:text-[#356963] ${inter.className}`}
                                  >
                                    #{benefit}
                                  </span>
                                ))
                              ) : (
                                <span
                                  className={`block text-left text-xs leading-relaxed text-[#0D2D40]/85 ${inter.className}`}
                                >
                                  {props.data.benefits ?? '-'}
                                </span>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Direct Contact Shortcut */}
                    <div className="mt-4 flex items-center justify-between border-t border-[#0D2D40]/12 pt-3 text-xs">
                      <span
                        className={`font-medium tracking-[0.12em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                      >
                        {tApt('hotline_label')}
                      </span>
                      <a
                        href="tel:+84965355355"
                        className={`inline-flex min-h-[44px] items-center font-bold tracking-[0.12em] text-[#356963] transition-colors hover:text-[#0D2D40] ${inter.className}`}
                      >
                        +84 (965) 355-355
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
