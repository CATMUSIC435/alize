'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { ApartmentData } from '@/data/apartments';
import { APARTMENTS_DATA } from '@/data/apartments';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { ApartmentCard } from './ApartmentCard';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

const TYPOLOGIES = ['ALL', 'GROUND_FLOOR_BASEMENT', 'FIRST_FLOOR', 'PENTHOUSE'] as const;
const BEDROOMS = ['ALL', '2', '3', '4'] as const;
const SORTS = ['RELEVANT', 'AREA_LOW_HIGH', 'AREA_HIGH_LOW'] as const;

export function ApartmentList(props: { apartments?: ApartmentData[] }) {
  const apartmentsSource =
    props.apartments && props.apartments.length > 0 ? props.apartments : APARTMENTS_DATA;
  const t = useTranslations('Index');
  const tApt = useTranslations('ApartmentsPage');
  const tAlt = useTranslations('MediaAlt');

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
        return t('all');
      }
    }
  };

  const getSortLabel = (sort: string) => {
    switch (sort) {
      case 'AREA_LOW_HIGH': {
        return t('area_low_high');
      }
      case 'AREA_HIGH_LOW': {
        return t('area_high_low');
      }
      default: {
        return t('relevant');
      }
    }
  };

  const [activeDropdown, setActiveDropdown] = useState<'typology' | 'bedrooms' | 'sort' | null>(
    null,
  );

  const [filterTypology, setFilterTypology] = useState<string>('ALL');
  const [filterBedrooms, setFilterBedrooms] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('RELEVANT');

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        event.target instanceof Node &&
        !dropdownRef.current.contains(event.target)
      ) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredAndSortedData = apartmentsSource
    .filter((apt) => filterTypology === 'ALL' || apt.typology === filterTypology)
    .filter((apt) => filterBedrooms === 'ALL' || apt.bedrooms.toString() === filterBedrooms)
    .toSorted((a, b) => {
      if (sortBy === 'AREA_LOW_HIGH') {
        return a.area - b.area;
      }
      if (sortBy === 'AREA_HIGH_LOW') {
        return b.area - a.area;
      }
      return 0;
    });

  const policyPillars = [
    {
      label: tApt('policy_price_label'),
      value: tApt('policy_price_val'),
    },
    {
      label: tApt('policy_payment_label'),
      value: tApt('policy_payment_val'),
    },
    {
      label: tApt('policy_operation_label'),
      value: tApt('policy_operation_val'),
    },
    {
      label: tApt('policy_tenure_label'),
      value: tApt('policy_tenure_val'),
    },
  ];

  const toggleDropdown = (dropdown: 'typology' | 'bedrooms' | 'sort') => {
    setActiveDropdown((prev) => (prev === dropdown ? null : dropdown));
  };

  const handleReset = () => {
    setFilterTypology('ALL');
    setFilterBedrooms('ALL');
    setSortBy('RELEVANT');
    setActiveDropdown(null);
  };

  return (
    <section className="relative w-full px-6 py-12 md:px-12 md:py-24">
      <div className="mx-auto w-full max-w-[1400px]">
        {/* Filter Bar */}
        <div className="relative z-20 mb-8 w-full">
          {/* Background Layer with Clip Path */}
          <div
            className="absolute inset-0 z-0 bg-[#0D2D40]/14 p-[1px]"
            style={{ clipPath: clipPathPolygon }}
          >
            <div className="h-full w-full bg-[#F8F5EE]" style={{ clipPath: clipPathPolygon }} />
          </div>

          {/* Content Layer (Not clipped) */}
          <div className="relative z-10 flex w-full flex-col items-start justify-between gap-4 px-6 py-5 sm:px-8 sm:py-6 md:flex-row md:items-center md:gap-0 md:py-7">
            <div
              className={`flex flex-wrap items-center gap-x-8 gap-y-2 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40] uppercase md:gap-14 md:text-xs ${inter.className}`}
              ref={dropdownRef}
            >
              {/* Typology Filter */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    toggleDropdown('typology');
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                >
                  <span className="text-[#0D2D40]/70">{t('typology')}</span>
                  <span>{getTypologyLabel(filterTypology)}</span>
                  <svg
                    width="10"
                    height="6"
                    viewBox="0 0 10 6"
                    fill="none"
                    className={`transition-transform ${activeDropdown === 'typology' ? 'rotate-180' : ''}`}
                  >
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
                <AnimatePresence>
                  {activeDropdown === 'typology' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 z-50 mt-3 min-w-[260px] bg-[#0D2D40]/18 p-[1px]"
                      style={{
                        clipPath: dropdownClip,
                        filter: 'drop-shadow(0 10px 25px rgba(13,45,64,0.12))',
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col bg-[#F8F5EE] py-2"
                        style={{ clipPath: dropdownClip }}
                      >
                        {TYPOLOGIES.map((typ) => (
                          <button
                            key={typ}
                            type="button"
                            onClick={() => {
                              setFilterTypology(typ);
                              setActiveDropdown(null);
                            }}
                            className={`min-h-[44px] w-full cursor-pointer px-5 py-3 text-left transition-colors hover:bg-[#B2D4CD]/25 focus-visible:bg-[#B2D4CD]/35 ${filterTypology === typ ? 'text-[#0D2D40]' : 'text-[#0D2D40]/75'}`}
                          >
                            {getTypologyLabel(typ)}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bedrooms Filter */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    toggleDropdown('bedrooms');
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                >
                  <span className="text-[#0D2D40]/70">{t('bedrooms')}</span>
                  <span>{filterBedrooms === 'ALL' ? t('all') : filterBedrooms}</span>
                  <svg
                    width="10"
                    height="6"
                    viewBox="0 0 10 6"
                    fill="none"
                    className={`transition-transform ${activeDropdown === 'bedrooms' ? 'rotate-180' : ''}`}
                  >
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
                <AnimatePresence>
                  {activeDropdown === 'bedrooms' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 z-50 mt-3 min-w-[160px] bg-[#0D2D40]/18 p-[1px]"
                      style={{
                        clipPath: dropdownClip,
                        filter: 'drop-shadow(0 10px 25px rgba(13,45,64,0.12))',
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col bg-[#F8F5EE] py-2"
                        style={{ clipPath: dropdownClip }}
                      >
                        {BEDROOMS.map((bed) => (
                          <button
                            key={bed}
                            type="button"
                            onClick={() => {
                              setFilterBedrooms(bed);
                              setActiveDropdown(null);
                            }}
                            className={`min-h-[44px] w-full cursor-pointer px-5 py-3 text-left transition-colors hover:bg-[#B2D4CD]/25 focus-visible:bg-[#B2D4CD]/35 ${filterBedrooms === bed ? 'text-[#0D2D40]' : 'text-[#0D2D40]/75'}`}
                          >
                            {bed === 'ALL' ? t('all') : bed}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sort By */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    toggleDropdown('sort');
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                >
                  <span className="text-[#0D2D40]/70">{t('sort_by')}</span>
                  <span>{getSortLabel(sortBy)}</span>
                  <svg
                    width="10"
                    height="6"
                    viewBox="0 0 10 6"
                    fill="none"
                    className={`transition-transform ${activeDropdown === 'sort' ? 'rotate-180' : ''}`}
                  >
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
                <AnimatePresence>
                  {activeDropdown === 'sort' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 z-50 mt-3 min-w-[260px] bg-[#0D2D40]/18 p-[1px]"
                      style={{
                        clipPath: dropdownClip,
                        filter: 'drop-shadow(0 10px 25px rgba(13,45,64,0.12))',
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col bg-[#F8F5EE] py-2"
                        style={{ clipPath: dropdownClip }}
                      >
                        {SORTS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setSortBy(s);
                              setActiveDropdown(null);
                            }}
                            className={`min-h-[44px] w-full cursor-pointer px-5 py-3 text-left transition-colors hover:bg-[#B2D4CD]/25 focus-visible:bg-[#B2D4CD]/35 ${sortBy === s ? 'text-[#0D2D40]' : 'text-[#0D2D40]/75'}`}
                          >
                            {getSortLabel(s)}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className={`mt-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase transition-colors hover:text-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] md:mt-0 md:text-xs ${inter.className}`}
            >
              {t('reset')}
            </button>
          </div>
        </div>

        {/* Collection Scope Clarification Note */}
        <div className="mb-8 flex flex-col items-start justify-between gap-3 border-b border-[#0D2D40]/12 pb-5 md:flex-row md:items-center">
          <p className={`text-xs leading-relaxed text-[#0D2D40]/75 md:text-sm ${inter.className}`}>
            {tApt('collection_note', {
              showing: filteredAndSortedData.length,
              total: apartmentsSource.length,
            })}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/contact"
              className={`text-[10px] font-bold tracking-[0.16em] text-[#356963] uppercase underline decoration-[#356963]/40 underline-offset-4 transition-colors hover:text-[#0D2D40] ${inter.className}`}
            >
              {tApt('policy_cta_pricing')} →
            </Link>
            <Link
              href="/sales-kit"
              className={`text-[10px] font-bold tracking-[0.16em] text-[#0D2D40]/70 uppercase underline decoration-[#0D2D40]/30 underline-offset-4 transition-colors hover:text-[#0D2D40] ${inter.className}`}
            >
              {tApt('policy_cta_sales_kit')}
            </Link>
          </div>
        </div>

        {/* Core Pricing & Condotel Policy Summary Strip */}
        <div className="mb-12 w-full bg-[#0D2D40]/14 p-[1px]" style={{ clipPath: clipPathPolygon }}>
          <div
            className="flex flex-col gap-6 bg-[#F8F5EE] px-6 py-6 md:px-10 md:py-8"
            style={{ clipPath: clipPathPolygon }}
          >
            <div className="flex flex-col items-start justify-between gap-3 border-b border-[#0D2D40]/10 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#356963]" />
                <h2
                  className={`text-[10px] font-semibold tracking-[0.16em] text-[#356963] uppercase md:text-[11px] ${lexendPeta.className}`}
                >
                  {tApt('policy_eyebrow')}
                </h2>
              </div>
              <Link
                href="/contact"
                className={`rounded-full border border-[#0D2D40]/25 bg-white/80 px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-[#0D2D40] uppercase transition-colors hover:border-[#0D2D40] hover:bg-[#0D2D40] hover:text-white ${inter.className}`}
              >
                {tApt('policy_cta_pricing')}
              </Link>
            </div>

            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {policyPillars.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col border-l border-[#0D2D40]/12 pl-4 first:border-l-0 first:pl-0 sm:odd:border-l-0 sm:odd:pl-0 lg:first:border-l-0 lg:first:pl-0 lg:odd:border-l lg:odd:pl-4"
                >
                  <dt
                    className={`text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                  >
                    {item.label}
                  </dt>
                  <dd
                    className={`mt-1.5 text-xs leading-relaxed font-medium text-[#0D2D40] md:text-[13px] ${inter.className}`}
                  >
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Empty Filter State */}
        {filteredAndSortedData.length === 0 && (
          <div className="mb-10 flex flex-col items-center justify-center rounded-sm border border-[#0D2D40]/15 bg-[#F8F5EE] px-6 py-12 text-center">
            <p className={`mb-4 text-sm text-[#0D2D40]/75 ${inter.className}`}>
              {tApt('no_results')}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className={`rounded-full border border-[#0D2D40] px-6 py-2.5 text-[10px] font-bold tracking-[0.18em] text-[#0D2D40] uppercase transition-colors hover:bg-[#0D2D40] hover:text-white ${inter.className}`}
            >
              {t('reset')}
            </button>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedData.map((apt) => (
            <ApartmentCard
              key={apt.id}
              data={{ ...apt, typology: getTypologyLabel(apt.typology) }}
            />
          ))}

          {/* Boutique Concept Promo Card */}
          <Link
            href="/contact"
            className="group relative block h-[700px] w-full cursor-pointer overflow-hidden lg:h-auto"
            style={{ clipPath: clipPathPolygon }}
          >
            <Image
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=800"
              alt={tAlt('boutique_concept')}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute inset-0 flex flex-col justify-end p-10">
              <h3
                className={`mb-6 text-4xl leading-[1.08] tracking-tight text-white uppercase md:text-5xl ${playfair.className}`}
              >
                {t('boutique_concept')}
              </h3>
              <p
                className={`max-w-sm text-sm leading-relaxed font-light text-white/90 md:text-base ${inter.className}`}
              >
                {t('boutique_desc')}
              </p>
            </div>

            <div className="absolute top-10 right-10 text-right">
              <p
                className={`text-[10px] leading-loose font-bold tracking-[0.2em] text-white uppercase md:text-xs ${inter.className}`}
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}
              >
                {t('book_a_call_contact')
                  .split(' ')
                  .map((word, i, arr) =>
                    i === arr.length - 1 ? (
                      <span key={i}>{word}</span>
                    ) : (
                      <span key={i}>
                        {word}
                        <br />
                      </span>
                    ),
                  )}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
