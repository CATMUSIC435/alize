import * as z from 'zod';
import type { ApartmentData } from '@/data/apartments';
import { getLocalizedApartments, sanitizeWpApartments } from '@/data/apartments';
import type { FaqCategory, FaqItem } from '@/data/faq';
import { getLocalizedFaqItems } from '@/data/faq';
import type { FloorLevel, UnitTypology } from '@/data/floorplans';
import { getLocalizedFloorLevels, getLocalizedUnitTypologies } from '@/data/floorplans';
import type { GalleryItem } from '@/data/gallery';
import { getLocalizedGalleryItems } from '@/data/gallery';
import type { LegalCategory, LegalDocument } from '@/data/legal';
import { getLocalizedLegalDocs } from '@/data/legal';
import type { LocalizedNewsData, NewsArticle, NewsContentBlock } from '@/data/news';
import { getLocalizedArticle, getLocalizedArticles, NEWS_ARTICLES } from '@/data/news';
import type { SalesCategory, SalesKitItem } from '@/data/sales';
import { getLocalizedSalesKit } from '@/data/sales';
import { LOCAL_BUSINESS_CONFIG } from '@/utils/Seo';
import { parseAlizeMeta, sanitizeWordPressHtml, stripHtml, WP_CACHE_TAGS, wpFetch } from './client';

const WpRenderedSchema = z.object({
  rendered: z.string().optional(),
});

const WpEmbeddedMediaSchema = z.object({
  source_url: z.string().optional(),
});

const WpEmbeddedTermSchema = z.object({
  name: z.string().optional(),
  slug: z.string().optional(),
  taxonomy: z.string().optional(),
});

const WpBasePostSchema = z.object({
  id: z.number(),
  slug: z.string(),
  link: z.string().optional(),
  date: z.string().optional(),
  modified: z.string().optional(),
  title: WpRenderedSchema.optional(),
  excerpt: WpRenderedSchema.optional(),
  content: WpRenderedSchema.optional(),
  meta: z.unknown().optional(),
  _embedded: z
    .object({
      'wp:featuredmedia': z.array(WpEmbeddedMediaSchema).optional(),
      'wp:term': z.array(z.array(WpEmbeddedTermSchema)).optional(),
    })
    .optional(),
});

type WpBasePost = z.infer<typeof WpBasePostSchema>;

const NewsContentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: z.string() }),
  z.object({
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string(),
  }),
  z.object({ type: z.literal('pullQuote'), quote: z.string(), author: z.string().optional() }),
  z.object({
    type: z.literal('image'),
    src: z.string(),
    caption: z.string().optional(),
    alt: z.string().optional(),
  }),
  z.object({ type: z.literal('takeaway'), title: z.string(), items: z.array(z.string()) }),
]);

const LocalizedNewsDataSchema = z.object({
  title: z.string().optional(),
  excerpt: z.string().optional(),
  categoryLabel: z.string().optional(),
  date: z.string().optional(),
  readTime: z.string().optional(),
  tags: z.array(z.string()).optional(),
  content: z.array(NewsContentBlockSchema).optional(),
  author: z
    .object({
      name: z.string(),
      role: z.string(),
      avatar: z.string(),
    })
    .optional(),
});

const WpPolicySectionSchema = z.object({
  title: z.string(),
  content: z.string(),
});

export type WpSiteSettings = {
  name: string;
  telephone: string;
  displayPhone: string;
  email: string;
  address: string;
  llmsIntro: string;
  frontendUrl?: string;
};

type WpPolicySection = z.infer<typeof WpPolicySectionSchema>;

export type WpPolicyPage = {
  slug: string;
  heroBadge?: string;
  heroHeading?: string;
  heroSubtitle?: string;
  lastUpdated?: string;
  sections: WpPolicySection[];
  contactBoxTitle?: string;
  contactBoxDesc?: string;
  wpLink?: string;
};

const DEFAULT_COVER_IMAGE =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1920';
const DEFAULT_AUTHOR_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';

const NEWS_CATEGORIES: readonly NewsArticle['category'][] = [
  'project',
  'architecture',
  'market',
  'lifestyle',
];
const FAQ_CATEGORIES: readonly FaqCategory[] = [
  'legal',
  'operations',
  'construction',
  'amenities',
  'finance',
];
const LEGAL_CATEGORIES: readonly LegalCategory[] = ['planning', 'land', 'safety', 'contract'];
const LEGAL_STATUSES: readonly LegalDocument['status'][] = ['approved', 'active', 'certified'];
const SALES_CATEGORIES: readonly SalesCategory[] = [
  'brochure',
  'pricing',
  'investment',
  'specifications',
  'floorplans',
];
const SALES_FILE_FORMATS: readonly SalesKitItem['fileFormat'][] = ['PDF', 'ZIP', 'XLSX'];
const GALLERY_CATEGORIES: readonly GalleryItem['category'][] = [
  'architecture',
  'interior',
  'amenities',
  'lifestyle',
  'video',
];
const GALLERY_ASPECT_RATIOS: readonly GalleryItem['aspectRatio'][] = ['wide', 'tall', 'square'];
const FLOOR_ZONES: readonly FloorLevel['zone'][] = [
  'podium',
  'wellness',
  'condotel_typical',
  'penthouse',
  'sky_oasis',
];
const VIEW_TYPES: readonly UnitTypology['viewType'][] = [
  'direct_ocean',
  'ocean_and_city',
  'son_tra_peninsula',
  'han_river_skyline',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonEmpty(value: string | undefined): string | undefined {
  return value && value.length > 0 ? value : undefined;
}

function getString(record: Record<string, unknown> | undefined, key: string): string | undefined {
  const value = record?.[key];
  return typeof value === 'string' ? value : undefined;
}

function getNonEmptyString(
  record: Record<string, unknown> | undefined,
  key: string,
): string | undefined {
  const value = record?.[key];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function getNumber(record: Record<string, unknown> | undefined, key: string): number | undefined {
  const value = record?.[key];
  return typeof value === 'number' ? value : undefined;
}

function getBoolean(record: Record<string, unknown> | undefined, key: string): boolean | undefined {
  const value = record?.[key];
  return typeof value === 'boolean' ? value : undefined;
}

function getStringArray(
  record: Record<string, unknown> | undefined,
  key: string,
): string[] | undefined {
  const value = record?.[key];
  if (!Array.isArray(value)) {
    return undefined;
  }
  return value.filter((item): item is string => typeof item === 'string');
}

function getRecord(
  record: Record<string, unknown> | undefined,
  key: string,
): Record<string, unknown> | undefined {
  const value = record?.[key];
  return isRecord(value) ? value : undefined;
}

function getPostMeta(post: WpBasePost): Record<string, unknown> {
  return parseAlizeMeta(isRecord(post.meta) ? post.meta : undefined);
}

function getRawTranslation(
  meta: Record<string, unknown>,
  locale: string,
): Record<string, unknown> | undefined {
  const translations = getRecord(meta, 'translations');
  return getRecord(translations, locale);
}

function getNonDefaultTranslation(
  meta: Record<string, unknown>,
  locale: string,
): Record<string, unknown> | undefined {
  if (locale === 'vi') {
    return undefined;
  }
  return getRawTranslation(meta, locale);
}

function pickLocalizedString(
  tr: Record<string, unknown> | undefined,
  meta: Record<string, unknown>,
  key: string,
  fallback = '',
): string {
  return getString(tr, key) ?? getString(meta, key) ?? fallback;
}

function pickOptionalLocalizedString(
  tr: Record<string, unknown> | undefined,
  meta: Record<string, unknown>,
  key: string,
): string | undefined {
  return getString(tr, key) ?? getString(meta, key);
}

function pickLocalizedStringArray(
  tr: Record<string, unknown> | undefined,
  meta: Record<string, unknown>,
  key: string,
): string[] {
  return getStringArray(tr, key) ?? getStringArray(meta, key) ?? [];
}

function pickEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  for (const candidate of allowed) {
    if (value === candidate) {
      return candidate;
    }
  }
  return fallback;
}

function parseWpPosts(raw: unknown): WpBasePost[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const posts: WpBasePost[] = [];
  for (const item of raw) {
    const parsed = WpBasePostSchema.safeParse(item);
    if (parsed.success) {
      posts.push(parsed.data);
    }
  }
  return posts;
}

async function fetchWpPosts(endpoint: string, tags: string[]): Promise<WpBasePost[]> {
  const raw = await wpFetch(endpoint, { tags, revalidate: 3600 });
  return parseWpPosts(raw);
}

function getFeaturedImageUrl(post: WpBasePost, fallback: string): string {
  const embedded = post._embedded?.['wp:featuredmedia']?.[0]?.source_url;
  return embedded && embedded.trim() !== '' ? embedded : fallback;
}

function formatIsoToDisplayDate(iso: string | undefined, locale: string): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const localeMap: Record<string, string> = {
    vi: 'vi-VN',
    en: 'en-US',
    zh: 'zh-CN',
  };
  return new Intl.DateTimeFormat(localeMap[locale] ?? 'vi-VN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function getDefaultReadTime(locale: string): string {
  if (locale === 'en') {
    return '4 min read';
  }
  if (locale === 'zh') {
    return '4 分钟阅读';
  }
  return '4 phút đọc';
}

function parseNewsBlocks(value: unknown): NewsContentBlock[] {
  const parsed = z.array(NewsContentBlockSchema).safeParse(value);
  return parsed.success ? parsed.data : [];
}

function parseNewsTranslations(value: unknown): Record<string, LocalizedNewsData> | undefined {
  const parsed = z.record(z.string(), LocalizedNewsDataSchema).safeParse(value);
  return parsed.success ? parsed.data : undefined;
}

function extractPostTerms(post: WpBasePost): {
  wpTags: string[];
  wpCategoryName?: string;
  wpCategorySlug?: string;
} {
  const terms = (post._embedded?.['wp:term'] ?? []).flat();
  const wpTags: string[] = [];
  let wpCategoryName: string | undefined;
  let wpCategorySlug: string | undefined;

  for (const term of terms) {
    if (term.taxonomy === 'post_tag' && term.name) {
      wpTags.push(term.name);
    } else if (term.taxonomy === 'category' && !wpCategoryName && !wpCategorySlug) {
      wpCategoryName = term.name;
      wpCategorySlug = term.slug;
    }
  }

  return { wpTags, wpCategoryName, wpCategorySlug };
}

function parseNewsAuthor(meta: Record<string, unknown>): NewsArticle['author'] {
  const author = getRecord(meta, 'author');
  return {
    name: getString(author, 'name') ?? 'Ban Biên Tập Alizé',
    role: getString(author, 'role') ?? 'Alizé Residence & DXMD Vietnam',
    avatar: getString(author, 'avatar') ?? DEFAULT_AUTHOR_AVATAR,
  };
}

function mapWpPostToNewsArticle(post: WpBasePost, locale: string): NewsArticle {
  const meta = getPostMeta(post);
  const { wpTags, wpCategoryName, wpCategorySlug } = extractPostTerms(post);
  const rawHtml = post.content?.rendered ?? '';
  const blocks = parseNewsBlocks(meta.contentBlocks);
  const metaTags = getStringArray(meta, 'tags');
  const nowIso = new Date().toISOString();

  const baseArticle: NewsArticle = {
    id: String(post.id),
    slug: post.slug,
    title: nonEmpty(stripHtml(post.title?.rendered)) ?? post.slug,
    excerpt: nonEmpty(stripHtml(post.excerpt?.rendered)) ?? stripHtml(rawHtml).slice(0, 220),
    category: pickEnum(meta.category ?? wpCategorySlug, NEWS_CATEGORIES, 'project'),
    categoryLabel: getString(meta, 'categoryLabel') ?? wpCategoryName ?? 'Dự án',
    date: getNonEmptyString(meta, 'date') ?? formatIsoToDisplayDate(post.date, locale),
    isoDate: post.date ?? nowIso,
    modifiedDate: post.modified ?? post.date ?? nowIso,
    readTime: getString(meta, 'readTime') ?? getDefaultReadTime(locale),
    featured: Boolean(meta.featured),
    coverImage:
      getNonEmptyString(meta, 'coverImage') ?? getFeaturedImageUrl(post, DEFAULT_COVER_IMAGE),
    author: parseNewsAuthor(meta),
    tags: metaTags && metaTags.length > 0 ? metaTags : wpTags,
    content: blocks,
    htmlContent:
      blocks.length === 0 && rawHtml.trim() !== '' ? sanitizeWordPressHtml(rawHtml) : undefined,
    wpLink: post.link,
    translations: parseNewsTranslations(meta.translations),
  };

  return getLocalizedArticle(baseArticle, locale);
}

/**
 * Fetches news articles from WordPress REST API (`posts`), falling back to local data if empty/offline.
 * @param locale - Active locale code for localized article content.
 * @returns List of localized news articles.
 */
export async function getWpNewsArticles(locale: string): Promise<NewsArticle[]> {
  const posts = await fetchWpPosts(
    '/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia,wp:term&orderby=date&order=desc',
    [WP_CACHE_TAGS.posts],
  );

  if (posts.length === 0) {
    return getLocalizedArticles(locale);
  }

  return posts.map((post) => mapWpPostToNewsArticle(post, locale));
}

export async function getWpNewsArticleBySlug(
  slug: string,
  locale: string,
): Promise<NewsArticle | null> {
  const posts = await fetchWpPosts(
    `/wp-json/wp/v2/posts?slug=${encodeURIComponent(slug)}&_embed=wp:featuredmedia,wp:term`,
    [WP_CACHE_TAGS.posts, `wp-post-${slug}`],
  );

  if (posts[0]) {
    return mapWpPostToNewsArticle(posts[0], locale);
  }

  const local = NEWS_ARTICLES.find((article) => article.slug === slug);
  return local ? getLocalizedArticle(local, locale) : null;
}

export async function getWpNewsSlugs(): Promise<string[]> {
  const raw = await wpFetch('/wp-json/wp/v2/posts?per_page=100&_fields=slug', {
    tags: [WP_CACHE_TAGS.posts],
    revalidate: 3600,
  });

  if (Array.isArray(raw)) {
    const slugs = raw
      .map((item) => (isRecord(item) ? getNonEmptyString(item, 'slug') : undefined))
      .filter((slug): slug is string => slug !== undefined);

    if (slugs.length > 0) {
      return slugs;
    }
  }

  return NEWS_ARTICLES.map((article) => article.slug);
}

function mapWpApartment(item: WpBasePost, locale: string): ApartmentData {
  const meta = getPostMeta(item);
  const id = getNonEmptyString(meta, 'id') ?? getNonEmptyString(meta, 'number') ?? item.slug;
  const tr = getRawTranslation(meta, locale);
  const baseDescription =
    getNonEmptyString(meta, 'description') ??
    nonEmpty(stripHtml(item.excerpt?.rendered)) ??
    stripHtml(item.content?.rendered);
  const baseBenefits = getStringArray(meta, 'benefits') ?? [];
  const trBenefits = getStringArray(tr, 'benefits');

  return {
    id,
    typology: getString(meta, 'typology') ?? 'FIRST_FLOOR',
    completion: getString(meta, 'completion') ?? '4Q 2026',
    image: getNonEmptyString(meta, 'image') ?? getFeaturedImageUrl(item, DEFAULT_COVER_IMAGE),
    number: getString(meta, 'number') ?? id,
    block: getString(meta, 'block') ?? 'B1',
    floor: getString(meta, 'floor') ?? '1',
    bedrooms: getNumber(meta, 'bedrooms') ?? 2,
    area: getNumber(meta, 'area') ?? 100,
    terrace: getNumber(meta, 'terrace'),
    garden: getNumber(meta, 'garden'),
    description: getString(tr, 'description') ?? baseDescription,
    benefits: trBenefits && trBenefits.length > 0 ? trBenefits : baseBenefits,
    gallery: getStringArray(meta, 'gallery') ?? [],
    wpLink: item.link,
  };
}

/**
 * Fetches apartments from WordPress CPT (`apartment`), falling back to APARTMENTS_DATA.
 * Supports multilingual `description` and `benefits` via `translations[locale]`.
 * @param locale - Active locale code used to resolve translated descriptions and benefits.
 * @returns List of apartment records.
 */
export async function getWpApartments(locale = 'vi'): Promise<ApartmentData[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/apartment?per_page=100&_embed=wp:featuredmedia&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.apartments],
  );

  if (items.length === 0) {
    return getLocalizedApartments(locale);
  }

  return sanitizeWpApartments(
    items.map((item) => mapWpApartment(item, locale)),
    locale,
  );
}

export async function getWpApartmentById(id: string, locale = 'vi'): Promise<ApartmentData | null> {
  const all = await getWpApartments(locale);
  return all.find((apt) => apt.id === id) ?? null;
}

export async function getWpApartmentIds(): Promise<string[]> {
  const all = await getWpApartments('vi');
  return all.map((apt) => apt.id);
}

function parsePolicySections(value: unknown): WpPolicySection[] {
  const parsed = z.array(WpPolicySectionSchema).safeParse(value);
  return parsed.success ? parsed.data : [];
}

/**
 * Fetches structured policy page content (`privacy`, `terms`, `regulations`) from WordPress Pages.
 * Returns null if not yet created in WordPress so the route falls back seamlessly to next-intl.
 * @param slug - WordPress page slug identifying the policy document.
 * @param locale - Active locale code for localized policy sections.
 * @returns Structured policy page content, or null if not available in WordPress.
 */
export async function getWpPolicyPage(
  slug: 'privacy' | 'terms' | 'regulations',
  locale: string,
): Promise<WpPolicyPage | null> {
  const pages = await fetchWpPosts(`/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}`, [
    WP_CACHE_TAGS.pages,
    `wp-page-${slug}`,
  ]);

  const [page] = pages;
  if (!page) {
    return null;
  }

  const meta = getPostMeta(page);
  const tr = getNonDefaultTranslation(meta, locale);
  const localizedSections = parsePolicySections(tr?.sections);
  const sections =
    localizedSections.length > 0 ? localizedSections : parsePolicySections(meta.sections);

  if (sections.length === 0) {
    return null;
  }

  return {
    slug,
    heroBadge: pickOptionalLocalizedString(tr, meta, 'heroBadge'),
    heroHeading: pickOptionalLocalizedString(tr, meta, 'heroHeading'),
    heroSubtitle: pickOptionalLocalizedString(tr, meta, 'heroSubtitle'),
    lastUpdated: pickOptionalLocalizedString(tr, meta, 'lastUpdated'),
    sections,
    contactBoxTitle: pickOptionalLocalizedString(tr, meta, 'contactBoxTitle'),
    contactBoxDesc: pickOptionalLocalizedString(tr, meta, 'contactBoxDesc'),
    wpLink: page.link,
  };
}

function mapWpFaqItem(item: WpBasePost, locale: string): FaqItem {
  const meta = getPostMeta(item);
  const tr = getNonDefaultTranslation(meta, locale);

  return {
    id: getNonEmptyString(meta, 'id') ?? String(item.id),
    category: pickEnum(meta.category, FAQ_CATEGORIES, 'legal'),
    question: pickLocalizedString(tr, meta, 'question', stripHtml(item.title?.rendered)),
    answer: pickLocalizedString(tr, meta, 'answer', stripHtml(item.content?.rendered)),
    keyPoints: getStringArray(tr, 'keyPoints') ?? getStringArray(meta, 'keyPoints'),
  };
}

/**
 * Fetches FAQ items from WordPress CPT (`faq_item`).
 * @param locale - Active locale code for localized questions and answers.
 * @returns List of localized FAQ items.
 */
export async function getWpFaqItems(locale: string): Promise<FaqItem[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/faq_item?per_page=100&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.faq],
  );

  if (items.length === 0) {
    return getLocalizedFaqItems(locale);
  }

  return items.map((item) => mapWpFaqItem(item, locale));
}

function mapWpLegalDoc(item: WpBasePost, locale: string): LegalDocument {
  const meta = getPostMeta(item);
  const tr = getNonDefaultTranslation(meta, locale);

  return {
    id: getNonEmptyString(meta, 'id') ?? String(item.id),
    code: getString(meta, 'code') ?? '',
    title: pickLocalizedString(tr, meta, 'title', stripHtml(item.title?.rendered)),
    category: pickEnum(meta.category, LEGAL_CATEGORIES, 'planning'),
    authority: pickLocalizedString(tr, meta, 'authority'),
    issueDate: getString(meta, 'issueDate') ?? '',
    effectiveDate: getString(meta, 'effectiveDate') ?? '',
    status: pickEnum(meta.status, LEGAL_STATUSES, 'approved'),
    summary: pickLocalizedString(tr, meta, 'summary', stripHtml(item.excerpt?.rendered)),
    keyPoints: pickLocalizedStringArray(tr, meta, 'keyPoints'),
    documentUrl: getString(meta, 'documentUrl'),
    fileSize: getString(meta, 'fileSize'),
  };
}

/**
 * Fetches Legal Documents from WordPress CPT (`legal_doc`).
 * @param locale - Active locale code for localized legal document fields.
 * @returns List of localized legal documents.
 */
export async function getWpLegalDocs(locale: string): Promise<LegalDocument[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/legal_doc?per_page=100&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.legal],
  );

  if (items.length === 0) {
    return getLocalizedLegalDocs(locale);
  }

  return items.map((item) => mapWpLegalDoc(item, locale));
}

function mapWpSalesKitItem(item: WpBasePost, locale: string): SalesKitItem {
  const meta = getPostMeta(item);
  const tr = getNonDefaultTranslation(meta, locale);

  return {
    id: getNonEmptyString(meta, 'id') ?? String(item.id),
    title: pickLocalizedString(tr, meta, 'title', stripHtml(item.title?.rendered)),
    category: pickEnum(meta.category, SALES_CATEGORIES, 'brochure'),
    description: pickLocalizedString(tr, meta, 'description', stripHtml(item.excerpt?.rendered)),
    fileFormat: pickEnum(meta.fileFormat, SALES_FILE_FORMATS, 'PDF'),
    fileSize: getString(meta, 'fileSize') ?? '',
    releaseDate: getString(meta, 'releaseDate') ?? '',
    badge: pickOptionalLocalizedString(tr, meta, 'badge'),
    downloadUrl: getString(meta, 'downloadUrl'),
    previewImage:
      getNonEmptyString(meta, 'previewImage') ?? getFeaturedImageUrl(item, DEFAULT_COVER_IMAGE),
    highlights: pickLocalizedStringArray(tr, meta, 'highlights'),
  };
}

/**
 * Fetches Sales Kit items from WordPress CPT (`sales_kit`).
 * @param locale - Active locale code for localized sales kit metadata.
 * @returns List of localized sales kit items.
 */
export async function getWpSalesKitItems(locale: string): Promise<SalesKitItem[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/sales_kit?per_page=100&_embed=wp:featuredmedia&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.sales],
  );

  if (items.length === 0) {
    return getLocalizedSalesKit(locale);
  }

  return items.map((item) => mapWpSalesKitItem(item, locale));
}

const INFINITY_POOL_FALLBACK =
  'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=85&w=1400';

function sanitizeRooftopPoolImage(url: string, identifier: string): string {
  if (
    url.includes('photo-1540555700478-4be289fbecef') &&
    (identifier === 'gal-02' || identifier === 'floor-rooftop')
  ) {
    return INFINITY_POOL_FALLBACK;
  }
  return url;
}

function mapWpGalleryItem(item: WpBasePost, locale: string): GalleryItem {
  const meta = getPostMeta(item);
  const tr = getNonDefaultTranslation(meta, locale);
  const category = pickEnum(meta.category, GALLERY_CATEGORIES, 'architecture');
  const rawVideoUrl = getString(meta, 'videoUrl');
  const isPlaceholderVideo = rawVideoUrl?.includes('dQw4w9WgXcQ') ?? false;
  let videoUrl = isPlaceholderVideo ? '/Continuum-South-Tower.mp4' : rawVideoUrl;
  if (category === 'video' && !videoUrl) {
    videoUrl = '/Continuum-South-Tower.mp4';
  }
  const id = getNonEmptyString(meta, 'id') ?? String(item.id);
  const rawImage =
    getNonEmptyString(meta, 'image') ?? getFeaturedImageUrl(item, DEFAULT_COVER_IMAGE);

  return {
    id,
    category,
    image: sanitizeRooftopPoolImage(rawImage, id),
    title: pickLocalizedString(tr, meta, 'title', stripHtml(item.title?.rendered)),
    description: pickLocalizedString(tr, meta, 'description', stripHtml(item.excerpt?.rendered)),
    categoryLabel: pickLocalizedString(tr, meta, 'categoryLabel', 'Kiến trúc'),
    aspectRatio: pickEnum(meta.aspectRatio, GALLERY_ASPECT_RATIOS, 'wide'),
    location: pickLocalizedString(tr, meta, 'location'),
    photographer: getString(meta, 'photographer'),
    videoUrl,
    featured: getBoolean(meta, 'featured'),
  };
}

/**
 * Fetches Gallery items from WordPress CPT (`gallery_item`).
 * @param locale - Active locale code for localized gallery captions and titles.
 * @returns List of localized gallery items.
 */
export async function getWpGalleryItems(locale: string): Promise<GalleryItem[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/gallery_item?per_page=100&_embed=wp:featuredmedia&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.gallery],
  );

  if (items.length === 0) {
    return getLocalizedGalleryItems(locale);
  }

  return items.map((item) => mapWpGalleryItem(item, locale));
}

function mapWpFloorLevel(item: WpBasePost, locale: string): FloorLevel {
  const meta = getPostMeta(item);
  const tr = getNonDefaultTranslation(meta, locale);
  const id = getNonEmptyString(meta, 'id') ?? String(item.id);
  const rawPlateImage =
    getNonEmptyString(meta, 'floorPlateImage') ?? getFeaturedImageUrl(item, DEFAULT_COVER_IMAGE);

  return {
    id,
    levelNumber: getString(meta, 'levelNumber') ?? '',
    range: pickLocalizedString(tr, meta, 'range'),
    zone: pickEnum(meta.zone, FLOOR_ZONES, 'condotel_typical'),
    zoneLabel: pickLocalizedString(tr, meta, 'zoneLabel'),
    name: pickLocalizedString(tr, meta, 'name', stripHtml(item.title?.rendered)),
    description: pickLocalizedString(tr, meta, 'description', stripHtml(item.excerpt?.rendered)),
    unitsCount: getNumber(meta, 'unitsCount') ?? 0,
    ceilingHeight: getString(meta, 'ceilingHeight') ?? '3.4m',
    floorPlateImage: sanitizeRooftopPoolImage(rawPlateImage, id),
    elevationMeters: getNumber(meta, 'elevationMeters') ?? 0,
    viewOrientations: pickLocalizedStringArray(tr, meta, 'viewOrientations'),
    highlights: pickLocalizedStringArray(tr, meta, 'highlights'),
    unitIds: getStringArray(meta, 'unitIds') ?? [],
  };
}

/**
 * Fetches Floorplan levels and typologies from WordPress CPTs (`floor_level`, `unit_typology`).
 * @param locale - Active locale code for localized floor level labels and highlights.
 * @returns List of localized floor levels.
 */
export async function getWpFloorLevels(locale: string): Promise<FloorLevel[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/floor_level?per_page=100&_embed=wp:featuredmedia&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.floorplans],
  );

  if (items.length === 0) {
    return getLocalizedFloorLevels(locale);
  }

  return items.map((item) => mapWpFloorLevel(item, locale));
}

function mapWpUnitTypology(item: WpBasePost, locale: string): UnitTypology {
  const meta = getPostMeta(item);
  const tr = getNonDefaultTranslation(meta, locale);
  const fallbackImage = getFeaturedImageUrl(item, DEFAULT_COVER_IMAGE);

  return {
    id: getNonEmptyString(meta, 'id') ?? String(item.id),
    code: getString(meta, 'code') ?? '',
    name: pickLocalizedString(tr, meta, 'name', stripHtml(item.title?.rendered)),
    bedrooms: getNumber(meta, 'bedrooms') ?? 1,
    bathrooms: getNumber(meta, 'bathrooms') ?? 1,
    grossArea: getNumber(meta, 'grossArea') ?? 50,
    netArea: getNumber(meta, 'netArea') ?? 45,
    balconyArea: getNumber(meta, 'balconyArea') ?? 5,
    ceilingHeight: getString(meta, 'ceilingHeight') ?? '3.4m',
    facing: pickLocalizedString(tr, meta, 'facing'),
    viewType: pickEnum(meta.viewType, VIEW_TYPES, 'direct_ocean'),
    description: pickLocalizedString(tr, meta, 'description', stripHtml(item.excerpt?.rendered)),
    plan2DImage: getNonEmptyString(meta, 'plan2DImage') ?? fallbackImage,
    plan3DImage: getNonEmptyString(meta, 'plan3DImage') ?? fallbackImage,
    features: pickLocalizedStringArray(tr, meta, 'features'),
  };
}

export async function getWpUnitTypologies(locale: string): Promise<UnitTypology[]> {
  const items = await fetchWpPosts(
    '/wp-json/wp/v2/unit_typology?per_page=100&_embed=wp:featuredmedia&orderby=menu_order&order=asc',
    [WP_CACHE_TAGS.floorplans],
  );

  if (items.length === 0) {
    return getLocalizedUnitTypologies(locale);
  }

  return items.map((item) => mapWpUnitTypology(item, locale));
}

export async function getWpSiteSettings(): Promise<WpSiteSettings> {
  const raw = await wpFetch('/wp-json/alize/v1/site-settings', {
    tags: [WP_CACHE_TAGS.settings],
    revalidate: 3600,
  });
  const remote = isRecord(raw) ? raw : undefined;

  return {
    name: getNonEmptyString(remote, 'name') ?? LOCAL_BUSINESS_CONFIG.name,
    telephone: getNonEmptyString(remote, 'telephone') ?? LOCAL_BUSINESS_CONFIG.telephone,
    displayPhone: getNonEmptyString(remote, 'displayPhone') ?? LOCAL_BUSINESS_CONFIG.displayPhone,
    email: getNonEmptyString(remote, 'email') ?? LOCAL_BUSINESS_CONFIG.email,
    address:
      getNonEmptyString(remote, 'address') ??
      `${LOCAL_BUSINESS_CONFIG.address.streetAddress}, ${LOCAL_BUSINESS_CONFIG.address.addressLocality}, ${LOCAL_BUSINESS_CONFIG.address.addressRegion}`,
    llmsIntro:
      getNonEmptyString(remote, 'llmsIntro') ??
      'Alizé Residence is a luxury oceanfront condotel and penthouse complex situated directly on My Khe Beach in Da Nang, Vietnam. Developed by A&T Group with aerodynamic architectural design by Aedas, the project features 39 above-ground floors and 3 basements.',
    frontendUrl: getString(remote, 'frontendUrl'),
  };
}
