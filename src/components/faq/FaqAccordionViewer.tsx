'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { FaqCategory, FaqItem } from '@/data/faq';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

type FaqAccordionViewerProps = {
  items: FaqItem[];
};

/**
 * Interactive FAQ viewer with real-time text searching, category chips, animated accordion panels, and support action cards.
 * @param props Component parameters including the FAQ items.
 * @returns The FaqAccordionViewer component.
 */
export function FaqAccordionViewer(props: FaqAccordionViewerProps) {
  const t = useTranslations('FaqPage');
  const [activeCategory, setActiveCategory] = useState<FaqCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'faq-1': true,
  });
  const [helpfulFeedback, setHelpfulFeedback] = useState<Record<string, boolean>>({});

  const toggleAccordion = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleHelpful = (id: string) => {
    setHelpfulFeedback((prev) => ({
      ...prev,
      [id]: true,
    }));
  };

  const query = searchQuery.trim().toLowerCase();

  const filteredItems = props.items.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const questionMatch = item.question.toLowerCase().includes(query);
    const answerMatch = item.answer.toLowerCase().includes(query);
    const pointsMatch = item.keyPoints?.some((pt) => pt.toLowerCase().includes(query)) ?? false;

    return questionMatch || answerMatch || pointsMatch;
  });

  const categories: { id: FaqCategory | 'all'; label: string }[] = [
    { id: 'all', label: t('filter_all') },
    { id: 'legal', label: t('filter_legal') },
    { id: 'operations', label: t('filter_operations') },
    { id: 'construction', label: t('filter_construction') },
    { id: 'amenities', label: t('filter_amenities') },
    { id: 'finance', label: t('filter_finance') },
  ];

  return (
    <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-12 md:pb-36">
      {/* Search Input Bar */}
      <div
        className="mb-10 bg-[#0D2D40]/16 p-[1px] shadow-sm drop-shadow-md"
        style={{ clipPath: clipPathPolygon }}
      >
        <div
          className="flex items-center gap-4 bg-[#F8F5EE] p-4 sm:p-5"
          style={{ clipPath: clipPathPolygon }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            className="shrink-0 text-[#356963]"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>

          <input
            type="text"
            aria-label={t('search_placeholder')}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
            placeholder={t('search_placeholder')}
            className={`min-h-[36px] w-full bg-transparent text-xs text-[#0D2D40] placeholder-[#0D2D40]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] sm:text-sm ${inter.className}`}
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
              }}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center px-2 text-xs font-bold tracking-wider text-[#356963] uppercase hover:text-[#0D2D40]"
            >
              {t('btn_clear_search')}
            </button>
          )}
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

      {/* FAQ Accordion List */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#0D2D40]/16 p-[1px] text-center" style={{ clipPath: clipPathPolygon }}>
          <div className="bg-[#F8F5EE] p-12 sm:p-16" style={{ clipPath: clipPathPolygon }}>
            <h3 className={`text-lg font-normal text-[#0D2D40] uppercase ${playfair.className}`}>
              {t('no_results_title')}
            </h3>
            <p className={`mt-2 text-xs text-[#0D2D40]/80 ${inter.className}`}>
              {t('no_results_desc')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-6 min-h-[44px] cursor-pointer border border-[#0D2D40] bg-[#0D2D40] px-6 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#F0EBE1] uppercase transition-colors hover:border-[#356963] hover:bg-[#356963]"
            >
              {t('btn_clear_search')}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-5">
          {filteredItems.map((item, idx) => {
            const isOpen = Boolean(openIds[item.id]);
            const isHelpfulSubmitted = Boolean(helpfulFeedback[item.id]);
            const itemNumber = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="bg-[#0D2D40]/16 p-[1px] drop-shadow-sm transition-all duration-300"
                style={{ clipPath: clipPathPolygon }}
              >
                <div
                  className="bg-[#F8F5EE] transition-colors duration-300"
                  style={{ clipPath: clipPathPolygon }}
                >
                  {/* Accordion Header Toggle */}
                  <button
                    type="button"
                    aria-label={item.question}
                    onClick={() => {
                      toggleAccordion(item.id);
                    }}
                    aria-expanded={isOpen}
                    className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 p-5 text-left sm:p-6 md:p-7"
                  >
                    <div className="flex items-start gap-4 sm:gap-6">
                      <span
                        className={`text-sm font-normal text-[#356963] sm:text-base md:text-lg ${playfair.className}`}
                      >
                        {itemNumber}
                      </span>
                      <h2
                        className={`text-sm leading-snug font-normal text-[#0D2D40] uppercase sm:text-base md:text-lg ${playfair.className}`}
                      >
                        {item.question}
                      </h2>
                    </div>

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0D2D40]/18 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 bg-[#0D2D40] text-[#F0EBE1]' : 'text-[#0D2D40]'
                      }`}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </button>

                  {/* Accordion Expandable Content */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#0D2D40]/12 px-5 pt-4 pb-6 sm:px-7 sm:pb-7">
                          {/* Answer Body */}
                          <p
                            className={`text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm ${inter.className}`}
                          >
                            {item.answer}
                          </p>

                          {/* Key Points Takeaway */}
                          {item.keyPoints && item.keyPoints.length > 0 && (
                            <div className="mt-4 border-l-2 border-[#356963] bg-[#B2D4CD]/20 p-4">
                              <span
                                className={`mb-2 block text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase ${inter.className}`}
                              >
                                {t('key_takeaways')}
                              </span>
                              <ul className="space-y-1.5">
                                {item.keyPoints.map((point, pIdx) => (
                                  <li
                                    key={pIdx}
                                    className="flex items-start gap-2 text-xs leading-relaxed text-[#0D2D40]/85"
                                  >
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#356963]" />
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Helpful Feedback Section */}
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#0D2D40]/12 pt-3 text-[11px] tracking-wider text-[#0D2D40]/75 uppercase">
                            <span>{t('helpful_prompt')}</span>
                            {isHelpfulSubmitted ? (
                              <span className="inline-flex min-h-[44px] items-center font-bold text-[#356963]">
                                ✓ {t('helpful_feedback_thanks')}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  handleHelpful(item.id);
                                }}
                                className="inline-flex min-h-[44px] cursor-pointer items-center border border-[#356963]/45 px-4 py-2 font-bold text-[#356963] transition-colors hover:bg-[#356963] hover:text-[#F0EBE1]"
                              >
                                {t('helpful_yes')}
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Support Box */}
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
              ALIZÉ CONCIERGE HELP DESK
            </span>
            <h3
              className={`mb-3 text-xl font-normal text-white uppercase sm:text-2xl ${playfair.className}`}
            >
              {t('support_box_title')}
            </h3>
            <p
              className={`text-xs leading-relaxed text-[#F0EBE1]/85 sm:text-sm ${inter.className}`}
            >
              {t('support_box_desc')}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="tel:+84965355355"
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center border border-[#B2D4CD] bg-[#B2D4CD] px-6 py-3.5 text-[11px] font-bold tracking-[0.18em] text-[#0D2D40] uppercase transition-all duration-300 hover:bg-white"
              style={{
                clipPath:
                  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
              }}
            >
              {t('btn_call_hotline')}
            </a>

            <Link
              href="/contact"
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center border border-white/30 bg-transparent px-6 py-3.5 text-[11px] font-bold tracking-[0.18em] text-[#F0EBE1] uppercase transition-all duration-300 hover:border-[#B2D4CD] hover:bg-white/10"
              style={{
                clipPath:
                  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
              }}
            >
              {t('btn_contact_concierge')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
