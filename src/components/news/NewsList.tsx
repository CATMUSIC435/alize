'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { NewsArticle } from '@/data/news';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';
import { NewsCard } from './NewsCard';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

export function NewsList(props: { articles: NewsArticle[]; featuredArticleId?: string }) {
  const tNews = useTranslations('NewsPage');
  const tAlt = useTranslations('MediaAlt');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('NEWEST');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<'category' | 'sort' | null>(null);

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

  const categories = [
    { id: 'ALL', label: tNews('all_topics') },
    { id: 'project', label: tNews('category_project') },
    { id: 'architecture', label: tNews('category_architecture') },
    { id: 'market', label: tNews('category_market') },
    { id: 'lifestyle', label: tNews('category_lifestyle') },
  ] as const;

  const sorts = [
    { id: 'NEWEST', label: tNews('sort_newest') },
    { id: 'OLDEST', label: tNews('sort_oldest') },
    { id: 'READ_TIME', label: tNews('sort_read_time') },
  ] as const;

  let filteredAndSorted = [...props.articles];

  // If in default view (ALL and no search), omit the hero featured article to prevent duplication
  if (selectedCategory === 'ALL' && !searchQuery.trim() && props.featuredArticleId) {
    filteredAndSorted = filteredAndSorted.filter((a) => a.id !== props.featuredArticleId);
  } else if (selectedCategory !== 'ALL') {
    filteredAndSorted = filteredAndSorted.filter((a) => a.category === selectedCategory);
  }

  // Search query
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredAndSorted = filteredAndSorted.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((tag) => tag.toLowerCase().includes(q)),
    );
  }

  // Sort
  if (sortBy === 'OLDEST') {
    filteredAndSorted.reverse();
  } else if (sortBy === 'READ_TIME') {
    filteredAndSorted.sort(
      (a, b) => Number.parseInt(a.readTime, 10) - Number.parseInt(b.readTime, 10),
    );
  }

  const toggleDropdown = (dropdown: 'category' | 'sort') => {
    setActiveDropdown((prev) => (prev === dropdown ? null : dropdown));
  };

  const handleReset = () => {
    setSelectedCategory('ALL');
    setSortBy('NEWEST');
    setSearchQuery('');
    setActiveDropdown(null);
  };

  const activeCategoryLabel =
    categories.find((c) => c.id === selectedCategory)?.label ?? tNews('all_topics');
  const activeSortLabel = sorts.find((s) => s.id === sortBy)?.label ?? tNews('sort_newest');

  return (
    <section className="relative w-full bg-transparent px-6 py-12 md:px-12 md:py-20">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* DUAL LAYER CHAMFERED FILTER BAR */}
        <div className="relative z-30 mb-12 w-full">
          {/* Background Chamfer Frame */}
          <div
            className="absolute inset-0 z-0 bg-[#0D2D40]/14 p-[1px]"
            style={{ clipPath: clipPathPolygon }}
          >
            <div className="h-full w-full bg-[#F8F5EE]" style={{ clipPath: clipPathPolygon }} />
          </div>

          {/* Filter Bar Content */}
          <div className="relative z-10 flex w-full flex-col items-start justify-between gap-4 px-6 py-5 md:flex-row md:items-center md:gap-8 md:px-10 md:py-7">
            <div
              className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40] uppercase md:gap-10 md:text-xs ${inter.className}`}
              ref={dropdownRef}
            >
              {/* Category Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    toggleDropdown('category');
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                >
                  <span className="text-[#0D2D40]/70">{tNews('filter_topic')}</span>
                  <span className="text-[#356963]">{activeCategoryLabel}</span>
                  <svg
                    width="10"
                    height="6"
                    viewBox="0 0 10 6"
                    fill="none"
                    className={`transition-transform ${activeDropdown === 'category' ? 'rotate-180' : ''}`}
                  >
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>

                <AnimatePresence>
                  {activeDropdown === 'category' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 z-50 mt-3 min-w-[220px] bg-[#0D2D40]/18 p-[1px]"
                      style={{
                        clipPath: dropdownClip,
                        filter: 'drop-shadow(0 10px 25px rgba(13,45,64,0.12))',
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col bg-[#F8F5EE] py-2"
                        style={{ clipPath: dropdownClip }}
                      >
                        {categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(cat.id);
                              setActiveDropdown(null);
                            }}
                            className={`min-h-[44px] w-full cursor-pointer px-5 py-3 text-left text-[11px] font-bold tracking-[0.14em] transition-colors hover:bg-[#B2D4CD]/25 focus-visible:bg-[#B2D4CD]/35 ${selectedCategory === cat.id ? 'text-[#356963]' : 'text-[#0D2D40]/75'}`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    toggleDropdown('sort');
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-1 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                >
                  <span className="text-[#0D2D40]/70">{tNews('filter_sort')}</span>
                  <span>{activeSortLabel}</span>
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
                      className="absolute top-full left-0 z-50 mt-3 min-w-[200px] bg-[#0D2D40]/18 p-[1px]"
                      style={{
                        clipPath: dropdownClip,
                        filter: 'drop-shadow(0 10px 25px rgba(13,45,64,0.12))',
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col bg-[#F8F5EE] py-2"
                        style={{ clipPath: dropdownClip }}
                      >
                        {sorts.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setSortBy(s.id);
                              setActiveDropdown(null);
                            }}
                            className={`min-h-[44px] w-full cursor-pointer px-5 py-3 text-left text-[11px] font-bold tracking-[0.14em] transition-colors hover:bg-[#B2D4CD]/25 focus-visible:bg-[#B2D4CD]/35 ${sortBy === s.id ? 'text-[#0D2D40]' : 'text-[#0D2D40]/75'}`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Search Bar Input */}
              <div className="flex items-center gap-2 border-b border-[#0D2D40]/25 pb-1">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-[#356963]"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  aria-label={tNews('search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                  }}
                  placeholder={tNews('search_placeholder')}
                  className="min-h-[36px] w-36 bg-transparent text-xs tracking-[0.06em] text-[#0D2D40] placeholder-[#0D2D40]/55 transition-all duration-300 focus:w-48 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963]"
                />
              </div>
            </div>

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleReset}
              className={`inline-flex min-h-[44px] cursor-pointer items-center px-1 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase transition-colors hover:text-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] md:text-xs ${inter.className}`}
            >
              {tNews('reset')}
            </button>
          </div>
        </div>

        {/* ARTICLES GRID */}
        {filteredAndSorted.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAndSorted.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}

            {/* Editorial Concept Promo Card */}
            <div
              className="group relative h-[600px] w-full cursor-pointer overflow-hidden lg:h-auto"
              style={{ clipPath: clipPathPolygon }}
            >
              <Image
                src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1200"
                alt={tAlt('architecture_showcase')}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D2D40] via-[#0D2D40]/60 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-95" />

              <div className="relative z-10 flex h-full flex-col justify-between p-8 text-white md:p-12">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold tracking-[0.2em] text-[#B2D4CD] uppercase ${inter.className}`}
                  >
                    {tNews('editorial_journal')}
                  </span>
                  <span className="h-[1px] w-12 bg-white/30" />
                </div>

                <div>
                  <h4
                    className={`mb-4 text-2xl leading-tight text-white uppercase sm:text-3xl ${playfair.className}`}
                  >
                    {tNews('promo_title')}
                  </h4>
                  <p
                    className={`mb-8 text-xs leading-relaxed text-[#F0EBE1]/85 ${inter.className}`}
                  >
                    {tNews('promo_desc')}
                  </p>
                  <Link
                    href="/apartments"
                    className={`inline-flex min-h-[44px] items-center gap-3 text-[11px] font-bold tracking-[0.18em] text-[#B2D4CD] uppercase transition-colors hover:text-white ${inter.className}`}
                  >
                    <span>{tNews('promo_explore')}</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p
              className={`text-sm tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
            >
              {tNews('no_articles')}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className={`mt-4 min-h-[44px] cursor-pointer px-4 text-xs font-bold tracking-[0.18em] text-[#356963] uppercase underline underline-offset-4 hover:text-[#0D2D40] ${inter.className}`}
            >
              {tNews('clear_filters')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
