'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { LegalCategory, LegalDocument } from '@/data/legal';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

type LegalDossierViewerProps = {
  documents: LegalDocument[];
};

/**
 * Interactive viewer for statutory legal documents with categorization, modal preview, and status indicators.
 * @param props Component parameters including the document list.
 * @returns The LegalDossierViewer component.
 */
export function LegalDossierViewer(props: LegalDossierViewerProps) {
  const t = useTranslations('LegalPage');
  const [activeCategory, setActiveCategory] = useState<LegalCategory | 'all'>('all');
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);

  const filteredDocs =
    activeCategory === 'all'
      ? props.documents
      : props.documents.filter((doc) => doc.category === activeCategory);

  const categories: { id: LegalCategory | 'all'; label: string }[] = [
    { id: 'all', label: t('filter_all') },
    { id: 'planning', label: t('filter_planning') },
    { id: 'land', label: t('filter_land') },
    { id: 'safety', label: t('filter_safety') },
    { id: 'contract', label: t('filter_contract') },
  ];

  return (
    <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-12 md:pb-36">
      {/* Statutory Milestone Highlights Ribbon */}
      <div
        className="mb-14 bg-[#0D2D40]/16 p-[1px] shadow-sm drop-shadow-md"
        style={{ clipPath: clipPathPolygon }}
      >
        <div
          className="grid grid-cols-2 gap-x-5 gap-y-5 bg-[#F8F5EE] p-5 sm:gap-6 sm:p-8 lg:grid-cols-4 lg:gap-8"
          style={{ clipPath: clipPathPolygon }}
        >
          <div className="border-r border-b border-[#0D2D40]/12 pr-4 pb-4 lg:border-b-0 lg:pb-0">
            <span
              className={`block text-[10.5px] font-bold tracking-[0.12em] text-[#356963] uppercase sm:text-[11px] sm:tracking-[0.14em] ${inter.className}`}
            >
              {t('stat_permit_title')}
            </span>
            <span
              className={`mt-1 block text-sm font-normal text-[#0D2D40] sm:text-lg ${playfair.className}`}
            >
              {t('stat_permit_val')}
            </span>
          </div>

          <div className="border-b border-[#0D2D40]/12 pb-4 lg:border-r lg:border-b-0 lg:pr-4 lg:pb-0">
            <span
              className={`block text-[10.5px] font-bold tracking-[0.12em] text-[#356963] uppercase sm:text-[11px] sm:tracking-[0.14em] ${inter.className}`}
            >
              {t('stat_planning_title')}
            </span>
            <span
              className={`mt-1 block text-sm font-normal text-[#0D2D40] sm:text-lg ${playfair.className}`}
            >
              {t('stat_planning_val')}
            </span>
          </div>

          <div className="border-r border-[#0D2D40]/12 pr-4">
            <span
              className={`block text-[10.5px] font-bold tracking-[0.12em] text-[#356963] uppercase sm:text-[11px] sm:tracking-[0.14em] ${inter.className}`}
            >
              {t('stat_fire_title')}
            </span>
            <span
              className={`mt-1 block text-sm font-normal text-[#0D2D40] sm:text-lg ${playfair.className}`}
            >
              {t('stat_fire_val')}
            </span>
          </div>

          <div>
            <span
              className={`block text-[10.5px] font-bold tracking-[0.12em] text-[#356963] uppercase sm:text-[11px] sm:tracking-[0.14em] ${inter.className}`}
            >
              {t('stat_land_title')}
            </span>
            <span
              className={`mt-1 block text-sm font-normal text-[#0D2D40] sm:text-lg ${playfair.className}`}
            >
              {t('stat_land_val')}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Category Chips (Single-row horizontal scroll on mobile, wrapped on desktop) */}
      <div
        data-lenis-prevent="true"
        className="-mx-6 mb-8 flex snap-x [scrollbar-width:none] items-center gap-2 overflow-x-auto px-6 pb-1.5 sm:mx-0 sm:mb-10 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveCategory(cat.id);
              }}
              className={`min-h-[44px] shrink-0 cursor-pointer snap-start px-4 py-2.5 text-[11px] font-bold tracking-[0.12em] whitespace-nowrap uppercase transition-all duration-300 sm:tracking-[0.14em] ${
                isActive
                  ? 'bg-[#0D2D40] text-[#F0EBE1] shadow-md'
                  : 'border border-[#0D2D40]/20 bg-[#F8F5EE]/85 text-[#0D2D40]/85 hover:border-[#356963] hover:text-[#0D2D40]'
              }`}
              style={{
                clipPath:
                  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        {filteredDocs.map((doc) => {
          let statusText = t('status_approved');
          if (doc.status === 'certified') {
            statusText = t('status_certified');
          } else if (doc.status === 'active') {
            statusText = t('status_active');
          }

          return (
            <motion.div
              key={doc.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="bg-[#0D2D40]/16 p-[1px] drop-shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:drop-shadow-md"
              style={{ clipPath: clipPathPolygon }}
            >
              <div
                className="flex h-full flex-col justify-between bg-[#F8F5EE] p-6 sm:p-8"
                style={{ clipPath: clipPathPolygon }}
              >
                <div>
                  {/* Top Meta: Code & Status */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#0D2D40]/12 pb-3">
                    <span
                      className={`text-[11px] font-bold tracking-[0.14em] text-[#356963] uppercase ${inter.className}`}
                    >
                      {doc.code}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border border-[#356963]/30 bg-[#B2D4CD]/25 px-3 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#356963] uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#356963]" />
                      {statusText}
                    </span>
                  </div>

                  {/* Document Title */}
                  <h2
                    className={`mb-3 text-lg leading-snug font-normal text-[#0D2D40] uppercase sm:text-xl ${playfair.className}`}
                  >
                    {doc.title}
                  </h2>

                  {/* Authority & Issue Date */}
                  <div className="mb-4 space-y-1 text-[11px] tracking-[0.1em] text-[#0D2D40]/75 uppercase">
                    <p>
                      <span className="font-bold text-[#0D2D40]">{t('issuing_authority')}:</span>{' '}
                      {doc.authority}
                    </p>
                    <p>
                      <span className="font-bold text-[#0D2D40]">{t('issue_date')}:</span>{' '}
                      {doc.issueDate}
                    </p>
                  </div>

                  {/* Summary Text */}
                  <p
                    className={`mb-5 text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm ${inter.className}`}
                  >
                    {doc.summary}
                  </p>

                  {/* Key Highlights */}
                  <div className="mb-6 border-t border-[#0D2D40]/12 pt-4">
                    <span
                      className={`mb-2.5 block text-[11px] font-bold tracking-[0.14em] text-[#356963] uppercase ${inter.className}`}
                    >
                      {t('key_highlights')}
                    </span>
                    <ul className="space-y-1.5">
                      {doc.keyPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#0D2D40]/85"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#356963]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDoc(doc);
                    }}
                    className="min-h-[44px] cursor-pointer border border-[#0D2D40] bg-[#0D2D40] px-5 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#F0EBE1] uppercase transition-colors hover:border-[#356963] hover:bg-[#356963]"
                    style={{
                      clipPath:
                        'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)',
                    }}
                  >
                    {t('btn_view_detail')}
                  </button>

                  <a
                    href="#contact"
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border border-[#356963]/45 bg-transparent px-4 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase transition-colors hover:bg-[#356963]/10"
                    style={{
                      clipPath:
                        'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)',
                    }}
                  >
                    <span>{t('btn_download_doc')}</span>
                    {doc.fileSize && (
                      <span className="text-[10px] opacity-80">({doc.fileSize})</span>
                    )}
                  </a>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Official Legal Commitment Box */}
      <div
        className="mt-16 bg-[#0D2D40]/16 p-[1px] shadow-sm drop-shadow-md md:mt-20"
        style={{ clipPath: clipPathPolygon }}
      >
        <div
          className="flex flex-col items-center justify-between gap-8 bg-[#0D2D40] p-8 text-center text-[#F0EBE1] sm:p-10 md:flex-row md:text-left lg:p-12"
          style={{ clipPath: clipPathPolygon }}
        >
          <div className="max-w-3xl">
            <span
              className={`mb-2 block text-[11px] font-bold tracking-[0.2em] text-[#B2D4CD] uppercase ${inter.className}`}
            >
              ALIZÉ RESIDENCE • TRUTH & INTEGRITY
            </span>
            <h3
              className={`mb-3 text-xl font-normal text-white uppercase sm:text-2xl ${playfair.className}`}
            >
              {t('legal_disclaimer_title')}
            </h3>
            <p
              className={`text-xs leading-relaxed text-[#F0EBE1]/85 sm:text-sm ${inter.className}`}
            >
              {t('legal_disclaimer_desc')}
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center border border-[#B2D4CD] bg-[#B2D4CD] px-6 py-3.5 text-[11px] font-bold tracking-[0.18em] text-[#0D2D40] uppercase transition-all duration-300 hover:bg-white"
            style={{
              clipPath:
                'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
            }}
          >
            {t('btn_schedule_consultation')}
          </Link>
        </div>
      </div>

      {/* Interactive Modal for Document Details (portaled above fixed header stacking context) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedDoc && (
              <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    setSelectedDoc(null);
                  }}
                  className="absolute inset-0 bg-[#0D2D40]/75 backdrop-blur-sm"
                />

                {/* Modal Dialog */}
                <motion.dialog
                  open
                  aria-modal="true"
                  aria-label={selectedDoc.title}
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as const }}
                  className="relative z-10 m-0 max-h-[90vh] w-full max-w-2xl overflow-y-auto border-0 bg-[#0D2D40]/20 p-[1px] text-left shadow-2xl"
                  style={{ clipPath: clipPathPolygon }}
                >
                  <div
                    className="flex flex-col justify-between bg-[#F8F5EE] p-6 sm:p-10"
                    style={{ clipPath: clipPathPolygon }}
                  >
                    {/* Header Row */}
                    <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#0D2D40]/15 pb-4">
                      <div>
                        <span className="text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase">
                          {selectedDoc.code}
                        </span>
                        <h3
                          className={`mt-1 text-xl leading-snug font-normal text-[#0D2D40] uppercase sm:text-2xl ${playfair.className}`}
                        >
                          {selectedDoc.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDoc(null);
                        }}
                        aria-label={t('modal_close')}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#0D2D40]/20 text-[#0D2D40] transition-colors hover:bg-[#0D2D40] hover:text-[#F0EBE1]"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    {/* Metadata Grid */}
                    <div className="mb-6 grid grid-cols-1 gap-3 rounded bg-[#B2D4CD]/22 p-4 text-xs tracking-[0.08em] sm:grid-cols-2">
                      <p>
                        <span className="font-bold text-[#356963] uppercase">
                          {t('modal_authority')}
                        </span>{' '}
                        <span className="text-[#0D2D40]">{selectedDoc.authority}</span>
                      </p>
                      <p>
                        <span className="font-bold text-[#356963] uppercase">
                          {t('modal_date')}
                        </span>{' '}
                        <span className="text-[#0D2D40]">{selectedDoc.issueDate}</span>
                      </p>
                    </div>

                    {/* Summary & Points */}
                    <div className="mb-6 space-y-4">
                      <p className="text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm">
                        {selectedDoc.summary}
                      </p>

                      <div className="border-t border-[#0D2D40]/12 pt-4">
                        <span className="mb-2 block text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase">
                          {t('key_highlights')}
                        </span>
                        <ul className="space-y-2">
                          {selectedDoc.keyPoints.map((point, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#0D2D40]/85"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#356963]" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Official Verification Footnote */}
                    <div className="mb-6 border-l-2 border-[#356963] bg-[#B2D4CD]/20 p-3.5 text-xs leading-relaxed text-[#0D2D40]/80">
                      <p>{t('modal_official_notice')}</p>
                    </div>

                    {/* Modal Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-[#0D2D40]/12 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDoc(null);
                        }}
                        className="min-h-[44px] cursor-pointer border border-[#0D2D40]/25 px-5 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40] uppercase transition-colors hover:bg-[#0D2D40]/5"
                      >
                        {t('modal_close')}
                      </button>
                      <Link
                        href="/contact"
                        className="inline-flex min-h-[44px] items-center border border-[#0D2D40] bg-[#0D2D40] px-5 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#F0EBE1] uppercase transition-colors hover:border-[#356963] hover:bg-[#356963]"
                      >
                        {t('btn_schedule_consultation')}
                      </Link>
                    </div>
                  </div>
                </motion.dialog>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
