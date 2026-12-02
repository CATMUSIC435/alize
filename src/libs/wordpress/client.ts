import { redisGetJson, redisSetJson } from '@/libs/cache/upstash';
import { Env } from '@/libs/Env';

export const WP_CACHE_TAGS = {
  posts: 'wp-posts',
  pages: 'wp-pages',
  apartments: 'wp-apartments',
  floorplans: 'wp-floorplans',
  gallery: 'wp-gallery',
  legal: 'wp-legal',
  sales: 'wp-sales',
  faq: 'wp-faq',
  settings: 'wp-settings',
  navigation: 'wp-navigation',
  home: 'wp-home',
  seo: 'wp-seo',
} as const;

export function getWordPressBaseUrl(): string | null {
  const raw = Env.WORDPRESS_API_URL;
  if (!raw) {
    return null;
  }
  return raw.replace(/\/+$/u, '');
}

export function getWordPressAuthHeader(): string | null {
  const user = Env.WORDPRESS_APP_USER;
  const pass = Env.WORDPRESS_APP_PASSWORD;
  if (!user || !pass) {
    return null;
  }
  const token = Buffer.from(`${user}:${pass}`, 'utf-8').toString('base64');
  return `Basic ${token}`;
}

type WpFetchOptions = {
  tags?: string[];
  revalidate?: number | false;
  authenticated?: boolean;
  timeoutMs?: number;
  bypassRedis?: boolean;
};

/**
 * Fetches JSON from the Headless WordPress REST API with 2-tier caching:
 * - L1: Next.js Data Cache / ISR tags
 * - L2: Upstash Redis global cache (dramatically reduces load on WordPress PHP/MySQL)
 * Returns null gracefully on network or HTTP errors so local fallback data keeps pages online.
 * @param endpoint - WordPress REST API path relative to the configured base URL.
 * @param options - Caching, authentication, and timeout options for the request.
 * @returns Parsed JSON response payload, or null on configuration, network, or HTTP errors.
 */
export async function wpFetch(endpoint: string, options: WpFetchOptions = {}): Promise<unknown> {
  const baseUrl = getWordPressBaseUrl();
  if (!baseUrl) {
    return null;
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const primaryTag = options.tags?.[0] ?? 'general';
  const redisKey = `alize:wp:${primaryTag}:${normalizedEndpoint}`;
  const ttlSeconds = typeof options.revalidate === 'number' ? options.revalidate : 3600;

  // L2 Cache check: Upstash Redis (skip for authenticated writes or explicit bypass)
  if (!options.authenticated && !options.bypassRedis) {
    const cached = await redisGetJson(redisKey);
    if (cached !== null) {
      return cached;
    }
  }

  const url = `${baseUrl}${normalizedEndpoint}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.authenticated) {
    const auth = getWordPressAuthHeader();
    if (auth) {
      headers.Authorization = auth;
    }
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(options.timeoutMs ?? 6000),
      next: {
        revalidate: options.revalidate ?? 3600,
        tags: options.tags,
      },
    });

    if (!response.ok) {
      return null;
    }

    const data: unknown = await response.json();

    // Warm Upstash Redis cache asynchronously without blocking response
    if (!options.authenticated && !options.bypassRedis && data !== null) {
      void redisSetJson(redisKey, data, ttlSeconds);
    }

    return data;
  } catch {
    return null;
  }
}

export function stripHtml(input: string | undefined): string {
  if (!input) {
    return '';
  }
  return input
    .replaceAll(/<[^>]*>/gu, ' ')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll(/&#039;|&apos;/gu, "'")
    .replaceAll('&#8211;', '–')
    .replaceAll('&#8212;', '—')
    .replaceAll('&#8217;', '’')
    .replaceAll('&#8220;', '“')
    .replaceAll('&#8221;', '”')
    .replaceAll(/\s+/gu, ' ')
    .trim();
}

/**
 * Sanitizes Gutenberg HTML coming from WordPress before rendering to defend against stored XSS.
 * Removes script/style/object/embed/form tags, inline event handlers (on*), and javascript: URIs.
 * @param html - Raw HTML string returned by WordPress.
 * @returns Sanitized HTML string safe for rendering.
 */
export function sanitizeWordPressHtml(html: string): string {
  if (!html) {
    return '';
  }
  return html
    .replaceAll(
      /<\s*(script|style|object|embed|applet|form|input|button|textarea|select|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/giu,
      '',
    )
    .replaceAll(
      /<\s*(script|style|object|embed|applet|form|input|button|textarea|select|meta|link|base)[^>]*\/?>/giu,
      '',
    )
    .replaceAll(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/giu, '')
    .replaceAll(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/giu, '$1=$2#$2')
    .replaceAll(/(href|src)\s*=\s*(["'])\s*data:text\/html[^"']*\2/giu, '$1=$2#$2');
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseAlizeMeta(meta: Record<string, unknown> | undefined): Record<string, unknown> {
  const raw = meta?.alize_meta;
  if (typeof raw === 'string' && raw.trim() !== '') {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isPlainRecord(parsed)) {
        return parsed;
      }
    } catch {
      return {};
    }
  }
  if (isPlainRecord(raw)) {
    return raw;
  }
  return {};
}
