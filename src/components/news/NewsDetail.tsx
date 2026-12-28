'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { CircleButton } from '@/components/landing/CircleButton';
import type { NewsArticle, NewsContentBlock } from '@/data/news';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

const BROKEN_ARTICLE_IMAGE_ID = 'photo-1541888946425-d0fbb186f5f7';
const FALLBACK_ARTICLE_IMAGE =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=85&w=1600';

function sanitizeArticleImageSrc(src: string): string {
  if (src.includes(BROKEN_ARTICLE_IMAGE_ID)) {
    return FALLBACK_ARTICLE_IMAGE;
  }
  return src;
}

function ArticleFigureImage(props: {
  src: string;
  alt: string;
  fallbackSrc: string;
  caption?: string;
}) {
  const [imgSrc, setImgSrc] = useState(() => sanitizeArticleImageSrc(props.src));

  return (
    <figure className="my-10 w-full drop-shadow-md filter">
      <div
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D2D40]/8"
        style={{ clipPath: clipPathPolygon }}
      >
        <Image
          src={imgSrc}
          alt={props.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover"
          unoptimized
          onError={() => {
            if (imgSrc !== props.fallbackSrc) {
              setImgSrc(props.fallbackSrc);
            }
          }}
        />
      </div>
      {props.caption && (
        <figcaption
          className={`mt-3 text-center text-[11px] font-medium tracking-[0.12em] text-[#0D2D40]/75 uppercase md:text-xs ${inter.className}`}
        >
          — {props.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function NewsDetail(props: { article: NewsArticle }) {
  const t = useTranslations('Index');
  const tNews = useTranslations('NewsPage');
  const tAlt = useTranslations('MediaAlt');
  const [copied, setCopied] = useState(false);

  const shareWithWebApi = async () => {
    try {
      await navigator.share({
        title: props.article.title,
        text: props.article.excerpt,
        url: window.location.href,
      });
    } catch {
      // Dismissed or unsupported share action, keep silent
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      if (typeof navigator.share === 'function') {
        void shareWithWebApi();
        return;
      }

      void navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2500);
    }
  };

  const renderContentBlock = (block: NewsContentBlock, index: number) => {
    switch (block.type) {
      case 'paragraph': {
        return (
          <p
            key={index}
            className={`text-base leading-relaxed text-[#0D2D40]/85 md:text-lg ${inter.className} ${
              index === 0
                ? 'first-letter:float-left first-letter:mr-3 first-letter:text-5xl first-letter:font-bold first-letter:text-[#356963] md:first-letter:text-6xl'
                : ''
            }`}
          >
            {block.text}
          </p>
        );
      }
      case 'heading': {
        return (
          <h2
            key={index}
            className={`mt-12 mb-6 text-2xl leading-snug font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl md:text-4xl ${playfair.className}`}
          >
            {block.text}
          </h2>
        );
      }
      case 'pullQuote': {
        return (
          <div key={index} className="my-10 w-full drop-shadow-md filter">
            <div
              className="bg-sand-card relative flex flex-col justify-between overflow-hidden border border-[#D9CEBD]/80 p-8 text-[#0D2D40] sm:p-12 md:p-16"
              style={{ clipPath: clipPathPolygon }}
            >
              {/* Decorative quotation mark */}
              <span
                className={`pointer-events-none absolute -top-4 -left-2 font-serif text-8xl text-[#356963]/20 md:text-9xl ${playfair.className}`}
              >
                “
              </span>

              <blockquote
                className={`relative z-10 text-xl leading-snug font-normal text-[#0D2D40] sm:text-2xl md:text-3xl ${playfair.className}`}
              >
                "{block.quote}"
              </blockquote>

              {block.author && (
                <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-[#0D2D40]/15 pt-4">
                  <span className="h-[1px] w-6 bg-[#356963]" />
                  <span
                    className={`text-[11px] font-bold tracking-[0.18em] text-[#356963] uppercase md:text-xs ${inter.className}`}
                  >
                    {block.author}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      }
      case 'image': {
        return (
          <ArticleFigureImage
            key={index}
            src={block.src}
            alt={block.alt ?? tAlt('article_illustration')}
            fallbackSrc={props.article.coverImage || FALLBACK_ARTICLE_IMAGE}
            caption={block.caption}
          />
        );
      }
      case 'takeaway': {
        return (
          <div key={index} className="my-10 w-full drop-shadow-md filter">
            <div className="relative bg-[#D9CEBD] p-[1px]" style={{ clipPath: clipPathPolygon }}>
              <div
                className="flex flex-col bg-[#F8F5EE] p-8 sm:p-10 md:p-12"
                style={{ clipPath: clipPathPolygon }}
              >
                <div className="mb-6 flex items-center justify-between border-b border-[#0D2D40]/12 pb-4">
                  <span
                    className={`text-[11px] font-bold tracking-[0.2em] text-[#356963] uppercase md:text-xs ${inter.className}`}
                  >
                    {tNews('core_highlights')}
                  </span>
                  <span className="h-[1px] w-12 bg-[#356963]/40" />
                </div>

                <h3
                  className={`mb-6 text-xl leading-snug font-normal text-[#0D2D40] uppercase md:text-2xl ${playfair.className}`}
                >
                  {block.title}
                </h3>

                <ul className="flex flex-col space-y-3">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#356963]" />
                      <span
                        className={`text-xs leading-relaxed text-[#0D2D40]/85 md:text-sm ${inter.className}`}
                      >
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      }
      default: {
        return null;
      }
    }
  };

  return (
    <article className="relative w-full bg-transparent pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-12">
        {/* ARTICLE HEADER BLOCK */}
        <header className="mb-12 md:mb-20">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className={`flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#0D2D40]/70 uppercase md:text-xs ${inter.className}`}
          >
            <Link href="/" className="transition-colors hover:text-[#0D2D40]">
              {tNews('breadcrumb_home')}
            </Link>
            <span className="opacity-50">/</span>
            <Link href="/news" className="transition-colors hover:text-[#0D2D40]">
              {t('news')}
            </Link>
            <span className="opacity-50">/</span>
            <span className="text-[#356963]">{props.article.categoryLabel}</span>
          </nav>

          {/* Title with Signature Scaled Typography */}
          <h1
            className={`mt-6 text-3xl leading-[1.14] font-normal tracking-[0.01em] text-[#0D2D40] uppercase sm:text-5xl md:text-6xl lg:text-7xl xl:text-[80px] ${playfair.className}`}
          >
            {props.article.title}
          </h1>

          {/* Subtitle / Excerpt Lead */}
          <p
            className={`mt-8 max-w-4xl border-l-2 border-[#356963] pl-6 text-sm leading-relaxed text-[#0D2D40]/80 sm:text-base md:text-lg ${inter.className}`}
          >
            {props.article.excerpt}
          </p>
        </header>

        {/* 2-COLUMN LUXURY EDITORIAL LAYOUT */}
        <div className="flex flex-col gap-12 lg:flex-row xl:gap-20">
          {/* LEFT COLUMN: SCROLLABLE EDITORIAL STORY (65%) */}
          <div className="flex w-full flex-col lg:w-[62%] xl:w-[65%]">
            {/* Main Cover Image */}
            <div
              className="relative mb-12 aspect-[16/10] w-full overflow-hidden drop-shadow-xl filter"
              style={{ clipPath: clipPathPolygon }}
            >
              <Image
                src={props.article.coverImage}
                alt={props.article.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 65vw"
                className="object-cover"
              />
            </div>

            {/* Editorial Content Blocks or WordPress Gutenberg HTML */}
            {props.article.content.length > 0 && (
              <div className="flex flex-col space-y-6">
                {props.article.content.map((block, idx) => renderContentBlock(block, idx))}
              </div>
            )}
            {props.article.content.length === 0 && props.article.htmlContent && (
              <div
                className={`space-y-6 text-sm leading-[1.9] text-[#0D2D40]/85 sm:text-base [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-[#356963] [&_blockquote]:pl-6 [&_blockquote]:italic [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-[#0D2D40] [&_h2]:uppercase [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-[#0D2D40] [&_img]:my-6 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-sm [&_li]:ml-5 [&_li]:list-disc [&_p]:leading-[1.9] ${inter.className}`}
                dangerouslySetInnerHTML={{
                  __html: props.article.htmlContent.replaceAll(
                    'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?auto=format&fit=crop&q=85&w=1600',
                    FALLBACK_ARTICLE_IMAGE,
                  ),
                }}
              />
            )}

            {/* Tags & Footer Navigation */}
            <div className="mt-16 border-t border-[#0D2D40]/15 pt-8">
              <span
                className={`mb-3 block text-[11px] font-semibold tracking-[0.18em] text-[#0D2D40]/70 uppercase ${inter.className}`}
              >
                {tNews('related_articles')}
              </span>
              <div className="flex flex-wrap gap-2">
                {props.article.tags.map((tag, i) => (
                  <span
                    key={i}
                    className={`rounded-full border border-[#0D2D40]/15 bg-[#F8F5EE] px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#0D2D40] uppercase transition-colors hover:border-[#356963] hover:text-[#356963] ${inter.className}`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: STICKY METADATA & ACTIONS (35%) */}
          <aside
            aria-label={tNews('article_info')}
            className="relative w-full lg:w-[38%] xl:w-[35%]"
          >
            <div className="flex flex-col space-y-8 lg:sticky lg:top-32">
              {/* SPECIFICATION CARD WITH CHAMFERED CORNERS */}
              <div className="w-full drop-shadow-md filter">
                <div className="bg-[#D9CEBD] p-[1px]" style={{ clipPath: clipPathPolygon }}>
                  <div
                    className="flex flex-col bg-[#F8F5EE] p-8"
                    style={{ clipPath: clipPathPolygon }}
                  >
                    <div className="mb-6 flex items-center justify-between border-b border-[#0D2D40]/12 pb-4">
                      <span
                        className={`text-[11px] font-bold tracking-[0.2em] text-[#356963] uppercase ${inter.className}`}
                      >
                        {tNews('article_info')}
                      </span>
                      <span
                        className={`text-[11px] font-medium tracking-[0.16em] text-[#0D2D40]/70 uppercase ${inter.className}`}
                      >
                        VOL. 2026
                      </span>
                    </div>

                    <div className="flex flex-col space-y-4">
                      <div className="flex items-center justify-between border-b border-[#0D2D40]/8 pb-3 text-xs">
                        <span
                          className={`text-[11px] tracking-[0.12em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tNews('category_label')}
                        </span>
                        <span
                          className={`text-[11px] font-bold tracking-[0.12em] text-[#356963] uppercase ${inter.className}`}
                        >
                          {props.article.categoryLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-b border-[#0D2D40]/8 pb-3 text-xs">
                        <span
                          className={`text-[11px] tracking-[0.12em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tNews('published_date')}
                        </span>
                        <span
                          className={`text-[11px] font-bold tracking-[0.12em] text-[#0D2D40] uppercase ${inter.className}`}
                        >
                          {props.article.date}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-b border-[#0D2D40]/8 pb-3 text-xs">
                        <span
                          className={`text-[11px] tracking-[0.12em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tNews('reading_time')}
                        </span>
                        <span
                          className={`text-[11px] font-bold tracking-[0.12em] text-[#0D2D40] uppercase ${inter.className}`}
                        >
                          {props.article.readTime}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-xs">
                        <span
                          className={`text-[11px] tracking-[0.12em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                        >
                          {tNews('location_label')}
                        </span>
                        <span
                          className={`text-[11px] font-bold tracking-[0.12em] text-[#0D2D40] uppercase ${inter.className}`}
                        >
                          {tNews('location_val')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* AUTHOR BIO CARD */}
              <div className="w-full drop-shadow-md filter">
                <div className="bg-[#D9CEBD] p-[1px]" style={{ clipPath: clipPathPolygon }}>
                  <div
                    className="flex items-center gap-4 bg-[#F8F5EE] p-6"
                    style={{ clipPath: clipPathPolygon }}
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#356963]/50">
                      <Image
                        src={props.article.author.avatar}
                        alt={props.article.author.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={`text-[11px] font-bold tracking-[0.16em] text-[#356963] uppercase ${inter.className}`}
                      >
                        {tNews('editorial_label')}
                      </span>
                      <h4
                        className={`text-base font-semibold text-[#0D2D40] uppercase ${playfair.className}`}
                      >
                        {props.article.author.name}
                      </h4>
                      <p className={`text-xs text-[#0D2D40]/75 ${inter.className}`}>
                        {props.article.author.role}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* INTERACTIVE MAGNETIC CIRCLE BUTTON FOR SHARING */}
              <div className="flex flex-col items-center justify-center py-6">
                <CircleButton
                  text={copied ? tNews('link_copied') : tNews('share_article')}
                  variant="dark"
                  onClick={handleShare}
                  className="h-36 w-36 sm:h-44 sm:w-44 lg:h-48 lg:w-48"
                />
                <span
                  className={`mt-3 text-[11px] tracking-[0.16em] text-[#0D2D40]/70 uppercase ${inter.className}`}
                >
                  {copied ? tNews('copied_to_clipboard') : tNews('click_to_copy')}
                </span>
              </div>

              {/* APARTMENTS PROMO CTA */}
              <div className="w-full drop-shadow-md filter">
                <div
                  className="bg-[#0D2D40] p-8 text-center text-white"
                  style={{ clipPath: clipPathPolygon }}
                >
                  <span
                    className={`block text-[11px] font-bold tracking-[0.2em] text-[#B2D4CD] uppercase ${inter.className}`}
                  >
                    ALIZÉ RESIDENCE
                  </span>
                  <h4
                    className={`mt-2 mb-4 text-xl font-medium text-white uppercase ${playfair.className}`}
                  >
                    {tNews('promo_title')}
                  </h4>
                  <p className={`mb-6 text-xs text-white/80 ${inter.className}`}>
                    {tNews('promo_desc')}
                  </p>
                  <Link
                    href="/apartments"
                    className={`inline-flex min-h-[44px] items-center justify-center border border-white/30 bg-white/10 px-6 py-3 text-[11px] font-bold tracking-[0.16em] text-white uppercase transition-colors hover:bg-white hover:text-[#0D2D40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${inter.className}`}
                  >
                    {tNews('promo_explore')}
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
