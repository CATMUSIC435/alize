import type { Metadata } from 'next';
import { getBaseUrl } from '@/utils/Helpers';
import { formatSeoTitle } from '@/utils/Seo';
import { getWordPressBaseUrl, WP_CACHE_TAGS, wpFetch } from './client';

export type ParsedRankMathSeo = {
  title?: string;
  description?: string;
  focusKeywords: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  customJsonLdScripts: string[];
};

const WP_BOILERPLATE_SCHEMA_TYPES = new Set([
  'Article',
  'BlogPosting',
  'BreadcrumbList',
  'CollectionPage',
  'ImageObject',
  'NewsArticle',
  'Organization',
  'Person',
  'WebPage',
  'WebSite',
]);

function decodeHtmlEntities(str: string): string {
  return str
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll(/&#039;|&apos;/gu, "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&#8211;', '–')
    .replaceAll('&#8212;', '—')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

function extractMetaContent(
  headHtml: string,
  attrName: 'name' | 'property',
  key: string,
): string | undefined {
  const escapedKey = escapeRegex(key);
  const patternA = new RegExp(
    `<meta[^>]*${attrName}=["']${escapedKey}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    'iu',
  );
  const patternB = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${escapedKey}["'][^>]*>`,
    'iu',
  );
  const match = headHtml.match(patternA) ?? headHtml.match(patternB);
  const raw = match?.[1];
  return raw ? decodeHtmlEntities(raw) : undefined;
}

function stripDuplicateBrandSuffix(rawTitle: string | undefined): string | undefined {
  if (!rawTitle) {
    return undefined;
  }
  // Remove trailing WP site title suffixes so Next.js `title.template` does not duplicate the brand
  const cleaned = rawTitle
    .replace(/\s*[-|–—]\s*(?:Alizé Residence(?:\s+Đà Nẵng)?|ATService[\s\S]*)$/iu, '')
    .trim();
  return cleaned.length > 0 ? cleaned : rawTitle.trim();
}

function rewriteCmsUrlsInJsonLd(
  jsonText: string,
  wpOrigin: string,
  frontendOrigin: string,
  wpPermalink?: string,
  canonicalFrontendUrl?: string,
): string {
  if (!wpOrigin || !frontendOrigin) {
    return jsonText;
  }

  let output = jsonText;

  // 1. Rewrite exact WP post/CPT permalink to its exact Next.js canonical URL (e.g. /slug/ -> /news/slug)
  if (wpPermalink && canonicalFrontendUrl) {
    const cleanWpUrl = wpPermalink.replace(/\/+$/u, '');
    const cleanCanonical = canonicalFrontendUrl.replace(/\/+$/u, '');
    const wpUrlWithSlash = `${cleanWpUrl}/`;
    const cleanCanonicalJson = cleanCanonical.replaceAll('/', '\\/');

    for (const variant of [wpUrlWithSlash, cleanWpUrl]) {
      output = output.replaceAll(variant, cleanCanonical);
      output = output.replaceAll(variant.replaceAll('/', '\\/'), cleanCanonicalJson);
    }
  }

  if (wpOrigin === frontendOrigin) {
    return output;
  }

  // 2. Keep WordPress media library URLs (/wp-content/uploads/...) pointing to WP origin,
  // while rewriting remaining CMS origin URLs to the Next.js frontend domain.
  const escapedWp = escapeRegex(wpOrigin);
  const escapedWpJson = escapeRegex(wpOrigin.replaceAll('/', '\\/'));
  const frontendJson = frontendOrigin.replaceAll('/', '\\/');

  output = output.replaceAll(new RegExp(`${escapedWp}(?!/wp-content/)`, 'gu'), frontendOrigin);

  return output.replaceAll(
    new RegExp(`${escapedWpJson}(?!\\\\/wp-content\\\\/)`, 'gu'),
    frontendJson,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBoilerplateNode(node: Record<string, unknown>): boolean {
  const rawType = node['@type'];
  if (typeof rawType === 'string') {
    return WP_BOILERPLATE_SCHEMA_TYPES.has(rawType);
  }
  if (Array.isArray(rawType)) {
    const stringTypes = rawType.filter((item): item is string => typeof item === 'string');
    return (
      stringTypes.length > 0 && stringTypes.every((item) => WP_BOILERPLATE_SCHEMA_TYPES.has(item))
    );
  }
  return false;
}

function collectKeywordsFromNode(node: Record<string, unknown>, target: Set<string>): void {
  const rawKeywords = node.keywords;
  if (typeof rawKeywords === 'string') {
    for (const kw of rawKeywords.split(',')) {
      const trimmed = kw.trim();
      if (trimmed.length > 0) {
        target.add(trimmed);
      }
    }
  } else if (Array.isArray(rawKeywords)) {
    for (const item of rawKeywords) {
      if (typeof item === 'string' && item.trim().length > 0) {
        target.add(item.trim());
      }
    }
  }
}

function extractCustomSchemasAndKeywords(rewrittenJson: string): {
  keywords: string[];
  customScript: string | null;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rewrittenJson);
  } catch {
    return { keywords: [], customScript: null };
  }

  if (!isRecord(parsed)) {
    return { keywords: [], customScript: null };
  }

  const keywordSet = new Set<string>();

  if (Array.isArray(parsed['@graph'])) {
    const customNodes: Record<string, unknown>[] = [];
    for (const entry of parsed['@graph']) {
      if (isRecord(entry)) {
        collectKeywordsFromNode(entry, keywordSet);
        if (!isBoilerplateNode(entry)) {
          customNodes.push(entry);
        }
      }
    }

    const customScript =
      customNodes.length > 0
        ? JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': customNodes,
          })
        : null;

    return { keywords: [...keywordSet], customScript };
  }

  collectKeywordsFromNode(parsed, keywordSet);
  const customScript = isBoilerplateNode(parsed) ? null : JSON.stringify(parsed);

  return { keywords: [...keywordSet], customScript };
}

function parseOptionalInt(raw: string | undefined): number | undefined {
  if (!raw) {
    return undefined;
  }
  const num = Number.parseInt(raw, 10);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

function nonEmpty(value: string | undefined): string | undefined {
  return value && value.length > 0 ? value : undefined;
}

function mergeKeywordLists(
  focusKeywords: string[],
  fallbackKeywords: Metadata['keywords'],
): string[] | undefined {
  const existing: string[] = [];
  if (Array.isArray(fallbackKeywords)) {
    for (const kw of fallbackKeywords) {
      if (typeof kw === 'string' && kw.trim().length > 0) {
        existing.push(kw.trim());
      }
    }
  } else if (typeof fallbackKeywords === 'string' && fallbackKeywords.trim().length > 0) {
    existing.push(fallbackKeywords.trim());
  }

  const combined = [...focusKeywords, ...existing];
  if (combined.length === 0) {
    return undefined;
  }

  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const item of combined) {
    const lower = item.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      deduped.push(item);
    }
  }
  return deduped;
}

/**
 * Queries Rank Math SEO's Headless CMS endpoint (`/wp-json/rankmath/v1/getHead`),
 * extracts SEO title, description, focus keywords, social tags, article timestamps,
 * and filters custom rich JSON-LD schemas (stripping WordPress CMS boilerplate entities).
 * @param wpUrl - WordPress permalink URL to inspect with Rank Math.
 * @param canonicalFrontendUrl - Optional canonical frontend URL to replace WordPress permalinks in JSON-LD.
 * @returns Parsed Rank Math metadata and sanitized custom JSON-LD scripts, or null if unavailable.
 */
export async function getRankMathSeo(
  wpUrl: string | undefined,
  canonicalFrontendUrl?: string,
): Promise<ParsedRankMathSeo | null> {
  const wpBase = getWordPressBaseUrl();
  if (!wpBase || !wpUrl) {
    return null;
  }

  const encodedUrl = encodeURIComponent(wpUrl);
  const data = await wpFetch(`/wp-json/rankmath/v1/getHead?url=${encodedUrl}`, {
    tags: [WP_CACHE_TAGS.seo],
    revalidate: 3600,
  });

  if (!isRecord(data)) {
    return null;
  }

  const success = data.success === true;
  const headHtml = typeof data.head === 'string' ? data.head : '';

  if (!success || headHtml.trim() === '') {
    return null;
  }

  const titleMatch = headHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/iu);
  const rawTitleTag = titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]) : undefined;
  const ogTitle = extractMetaContent(headHtml, 'property', 'og:title');
  const twitterTitle = extractMetaContent(headHtml, 'name', 'twitter:title');
  const title = stripDuplicateBrandSuffix(rawTitleTag ?? ogTitle ?? twitterTitle);

  const description = extractMetaContent(headHtml, 'name', 'description');
  const ogDescription = extractMetaContent(headHtml, 'property', 'og:description');
  const ogImage = extractMetaContent(headHtml, 'property', 'og:image');
  const ogImageAlt = extractMetaContent(headHtml, 'property', 'og:image:alt');
  const ogImageWidth = parseOptionalInt(extractMetaContent(headHtml, 'property', 'og:image:width'));
  const ogImageHeight = parseOptionalInt(
    extractMetaContent(headHtml, 'property', 'og:image:height'),
  );
  const twitterDescription = extractMetaContent(headHtml, 'name', 'twitter:description');
  const twitterImage = extractMetaContent(headHtml, 'name', 'twitter:image');
  const articlePublishedTime = extractMetaContent(headHtml, 'property', 'article:published_time');
  const articleModifiedTime = extractMetaContent(headHtml, 'property', 'article:modified_time');

  const frontendOrigin = getBaseUrl().replace(/\/+$/u, '');
  const customJsonLdScripts: string[] = [];
  const keywordSet = new Set<string>();
  const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/giu;

  for (const match of headHtml.matchAll(jsonLdRegex)) {
    const body = match[1]?.trim();
    if (body) {
      const rewritten = rewriteCmsUrlsInJsonLd(
        body,
        wpBase,
        frontendOrigin,
        wpUrl,
        canonicalFrontendUrl,
      );
      const { keywords, customScript } = extractCustomSchemasAndKeywords(rewritten);
      for (const kw of keywords) {
        keywordSet.add(kw);
      }
      if (customScript) {
        customJsonLdScripts.push(customScript);
      }
    }
  }

  return {
    title,
    description,
    focusKeywords: [...keywordSet],
    ogTitle,
    ogDescription,
    ogImage,
    ogImageAlt,
    ogImageWidth,
    ogImageHeight,
    twitterTitle,
    twitterDescription,
    twitterImage,
    articlePublishedTime,
    articleModifiedTime,
    customJsonLdScripts,
  };
}

function buildOpenGraphImages(
  rm: ParsedRankMathSeo,
  fallbackImages: NonNullable<Metadata['openGraph']>['images'],
) {
  if (!rm.ogImage) {
    return fallbackImages;
  }
  return [
    {
      url: rm.ogImage,
      width: rm.ogImageWidth ?? 1200,
      height: rm.ogImageHeight ?? 630,
      alt: rm.ogImageAlt ?? rm.ogTitle ?? '',
    },
  ];
}

/**
 * Merges Rank Math Headless SEO fields into Next.js Metadata while strictly keeping
 * Next.js canonical, multilingual hreflang alternates, and site indexing directives intact.
 * @param fallback - Local Next.js fallback metadata including canonical and hreflang alternates.
 * @param rm - Parsed Rank Math SEO payload, or null when unavailable.
 * @returns Merged Next.js metadata object.
 */
export function mergeRankMathMetadata(fallback: Metadata, rm: ParsedRankMathSeo | null): Metadata {
  if (!rm) {
    return fallback;
  }

  const rawRmTitle = nonEmpty(rm.title);
  const title = rawRmTitle ? formatSeoTitle(rawRmTitle) : fallback.title;
  const description = nonEmpty(rm.description) ?? fallback.description;
  const keywords = mergeKeywordLists(rm.focusKeywords, fallback.keywords) ?? fallback.keywords;
  const fallbackTitleStr =
    rawRmTitle ?? (typeof fallback.title === 'string' ? fallback.title : undefined);
  const fallbackDescStr = typeof description === 'string' ? description : undefined;

  const existingOg: NonNullable<Metadata['openGraph']> = fallback.openGraph ?? {};
  const existingTwitter: NonNullable<Metadata['twitter']> = fallback.twitter ?? {};

  return {
    ...fallback,
    title,
    description,
    keywords,
    openGraph: {
      ...existingOg,
      title: rm.ogTitle ?? fallbackTitleStr ?? existingOg.title,
      description: rm.ogDescription ?? fallbackDescStr ?? existingOg.description,
      images: buildOpenGraphImages(rm, existingOg.images),
    },
    twitter: {
      ...existingTwitter,
      title: rm.twitterTitle ?? fallbackTitleStr ?? existingTwitter.title,
      description: rm.twitterDescription ?? fallbackDescStr ?? existingTwitter.description,
      images: rm.twitterImage ? [rm.twitterImage] : existingTwitter.images,
    },
  };
}
