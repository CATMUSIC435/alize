import type { Metadata } from 'next';
import { getBaseUrl } from '@/utils/Helpers';
import { getWordPressBaseUrl, WP_CACHE_TAGS, wpFetch } from './client';

export type ParsedRankMathSeo = {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  jsonLdScripts: string[];
};

function decodeHtmlEntities(str: string): string {
  return str
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll(/&#039;|&apos;/gu, "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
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

function nonEmpty(value: string | undefined): string | undefined {
  return value && value.length > 0 ? value : undefined;
}

/**
 * Queries Rank Math SEO's Headless CMS endpoint (`/wp-json/rankmath/v1/getHead`)
 * and extracts title, meta tags, social tags, and JSON-LD schema scripts.
 * @param wpUrl - WordPress permalink URL to inspect with Rank Math.
 * @param canonicalFrontendUrl - Optional canonical frontend URL to replace WordPress permalinks in JSON-LD.
 * @returns Parsed Rank Math metadata and JSON-LD scripts, or null if unavailable.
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

  if (typeof data !== 'object' || data === null) {
    return null;
  }

  const success = 'success' in data && data.success === true;
  const headHtml = 'head' in data && typeof data.head === 'string' ? data.head : '';

  if (!success || headHtml.trim() === '') {
    return null;
  }

  const titleMatch = headHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/iu);
  const title = titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]) : undefined;
  const description = extractMetaContent(headHtml, 'name', 'description');
  const ogTitle = extractMetaContent(headHtml, 'property', 'og:title');
  const ogDescription = extractMetaContent(headHtml, 'property', 'og:description');
  const ogImage = extractMetaContent(headHtml, 'property', 'og:image');
  const twitterTitle = extractMetaContent(headHtml, 'name', 'twitter:title');
  const twitterDescription = extractMetaContent(headHtml, 'name', 'twitter:description');
  const twitterImage = extractMetaContent(headHtml, 'name', 'twitter:image');

  const frontendOrigin = getBaseUrl().replace(/\/+$/u, '');
  const jsonLdScripts: string[] = [];
  const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/giu;

  for (const match of headHtml.matchAll(jsonLdRegex)) {
    const body = match[1]?.trim();
    if (body) {
      jsonLdScripts.push(
        rewriteCmsUrlsInJsonLd(body, wpBase, frontendOrigin, wpUrl, canonicalFrontendUrl),
      );
    }
  }

  return {
    title,
    description,
    ogTitle,
    ogDescription,
    ogImage,
    twitterTitle,
    twitterDescription,
    twitterImage,
    jsonLdScripts,
  };
}

/**
 * Merges Rank Math Headless SEO fields into Next.js Metadata while strictly keeping
 * Next.js canonical and multilingual hreflang alternates intact.
 * @param fallback - Local Next.js fallback metadata including canonical and hreflang alternates.
 * @param rm - Parsed Rank Math SEO payload, or null when unavailable.
 * @returns Merged Next.js metadata object.
 */
export function mergeRankMathMetadata(fallback: Metadata, rm: ParsedRankMathSeo | null): Metadata {
  if (!rm) {
    return fallback;
  }

  const title = nonEmpty(rm.title) ?? fallback.title;
  const description = nonEmpty(rm.description) ?? fallback.description;

  const existingOg: NonNullable<Metadata['openGraph']> = fallback.openGraph ?? {};
  const existingTwitter: NonNullable<Metadata['twitter']> = fallback.twitter ?? {};

  return {
    ...fallback,
    title,
    description,
    openGraph: {
      ...existingOg,
      title: rm.ogTitle ?? (typeof title === 'string' ? title : existingOg.title),
      description:
        rm.ogDescription ??
        (typeof description === 'string' ? description : existingOg.description),
      images: rm.ogImage
        ? [{ url: rm.ogImage, width: 1200, height: 630, alt: rm.ogTitle ?? '' }]
        : existingOg.images,
    },
    twitter: {
      ...existingTwitter,
      title: rm.twitterTitle ?? (typeof title === 'string' ? title : existingTwitter.title),
      description:
        rm.twitterDescription ??
        (typeof description === 'string' ? description : existingTwitter.description),
      images: rm.twitterImage ? [rm.twitterImage] : existingTwitter.images,
    },
  };
}
