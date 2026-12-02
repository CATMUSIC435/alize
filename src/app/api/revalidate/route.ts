import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { redisDeleteByPrefix } from '@/libs/cache/upstash';
import { Env } from '@/libs/Env';
import { routing } from '@/libs/I18nRouting';
import { WP_CACHE_TAGS } from '@/libs/wordpress/client';
import { getI18nPath } from '@/utils/Helpers';

type RevalidatePayload = {
  postType?: string;
  slug?: string;
};

const POST_TYPE_TO_TAG: Record<string, string> = {
  post: WP_CACHE_TAGS.posts,
  page: WP_CACHE_TAGS.pages,
  apartment: WP_CACHE_TAGS.apartments,
  floor_level: WP_CACHE_TAGS.floorplans,
  unit_typology: WP_CACHE_TAGS.floorplans,
  gallery_item: WP_CACHE_TAGS.gallery,
  legal_doc: WP_CACHE_TAGS.legal,
  sales_kit: WP_CACHE_TAGS.sales,
  faq_item: WP_CACHE_TAGS.faq,
  site_settings: WP_CACHE_TAGS.settings,
  navigation: WP_CACHE_TAGS.navigation,
  home: WP_CACHE_TAGS.home,
};

const POST_TYPE_TO_ROUTE: Record<string, string> = {
  post: '/news',
  apartment: '/apartments',
  floor_level: '/floorplans',
  unit_typology: '/floorplans',
  gallery_item: '/gallery',
  legal_doc: '/legal',
  sales_kit: '/sales-kit',
  faq_item: '/faq',
};

function isSecretValid(expected: string | undefined, incoming: string | null): boolean {
  if (!expected || !incoming) {
    return false;
  }
  const expectedBuf = Buffer.from(expected, 'utf-8');
  const incomingBuf = Buffer.from(incoming, 'utf-8');
  if (expectedBuf.length !== incomingBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, incomingBuf);
}

function parseRevalidatePayload(raw: unknown): RevalidatePayload {
  if (typeof raw !== 'object' || raw === null) {
    return {};
  }
  const postType = 'postType' in raw && typeof raw.postType === 'string' ? raw.postType : undefined;
  const slug = 'slug' in raw && typeof raw.slug === 'string' ? raw.slug : undefined;
  return { postType, slug };
}

/**
 * Webhook endpoint invoked by WordPress (`alize-headless-cms` plugin) on content publish/update/delete.
 * Purges Upstash Redis L2 cache, Next.js ISR cache tags, localized routes, sitemap.xml, and dynamic llms.txt.
 * @param request - Incoming webhook POST request containing the secret header and optional JSON payload.
 * @returns JSON response summarizing purged Redis keys, revalidated tags, and revalidated paths.
 */
export async function POST(request: Request) {
  const incomingSecret = request.headers.get('x-revalidate-secret');

  if (!isSecretValid(Env.REVALIDATE_SECRET, incomingSecret)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  let payload: RevalidatePayload = {};
  try {
    const rawBody: unknown = await request.json();
    payload = parseRevalidatePayload(rawBody);
  } catch {
    payload = {};
  }

  const postType = payload.postType ?? '';
  const slug = payload.slug ?? '';

  const revalidatedTags: string[] = [];
  const revalidatedPaths: string[] = [];
  let redisPurgedKeys = 0;

  const matchedTag = POST_TYPE_TO_TAG[postType];
  if (matchedTag) {
    revalidateTag(matchedTag, 'max');
    revalidatedTags.push(matchedTag);
    redisPurgedKeys += await redisDeleteByPrefix(`alize:wp:${matchedTag}:`);
  } else {
    for (const tag of Object.values(WP_CACHE_TAGS)) {
      revalidateTag(tag, 'max');
      revalidatedTags.push(tag);
    }
    redisPurgedKeys += await redisDeleteByPrefix('alize:wp:');
  }

  // Always refresh Rank Math SEO cache tag + Redis SEO keys
  revalidateTag(WP_CACHE_TAGS.seo, 'max');
  revalidatedTags.push(WP_CACHE_TAGS.seo);
  redisPurgedKeys += await redisDeleteByPrefix(`alize:wp:${WP_CACHE_TAGS.seo}:`);

  if (postType === 'post' && slug) {
    const slugTag = `wp-post-${slug}`;
    revalidateTag(slugTag, 'max');
    revalidatedTags.push(slugTag);
    redisPurgedKeys += await redisDeleteByPrefix(`alize:wp:${WP_CACHE_TAGS.posts}:`);
  }

  const baseRoute = POST_TYPE_TO_ROUTE[postType];
  if (baseRoute) {
    for (const locale of routing.locales) {
      const localizedList = getI18nPath(baseRoute, locale) || '/';
      revalidatePath(localizedList);
      revalidatedPaths.push(localizedList);

      if (slug && (postType === 'post' || postType === 'apartment')) {
        const localizedDetail = getI18nPath(`${baseRoute}/${slug}`, locale);
        revalidatePath(localizedDetail);
        revalidatedPaths.push(localizedDetail);
      }
    }
  } else {
    for (const locale of routing.locales) {
      const home = getI18nPath('', locale) || '/';
      revalidatePath(home, 'layout');
      revalidatedPaths.push(home);
    }
  }

  revalidatePath('/sitemap.xml');
  revalidatePath('/llms.txt');
  revalidatePath('/llms-full.txt');
  revalidatedPaths.push('/sitemap.xml', '/llms.txt', '/llms-full.txt');

  return NextResponse.json({
    ok: true,
    revalidatedAt: new Date().toISOString(),
    redisPurgedKeys,
    tags: [...new Set(revalidatedTags)],
    paths: [...new Set(revalidatedPaths)],
  });
}
