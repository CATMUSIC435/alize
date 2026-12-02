import * as z from 'zod';
import type { NavigationConfig, RawWpNavigationResponse } from '@/data/navigation';
import { mapNavigationResponse } from '@/data/navigation';
import { WP_CACHE_TAGS, wpFetch } from './client';

const RawWpNavItemSchema = z.object({
  id: z.string().optional(),
  href: z.string().optional(),
  enabled: z.boolean().optional(),
  show_in_footer: z.boolean().optional(),
  title_vi: z.string().optional(),
  title_en: z.string().optional(),
  title_zh: z.string().optional(),
  sub_vi: z.string().optional(),
  sub_en: z.string().optional(),
  sub_zh: z.string().optional(),
  image: z.string().optional(),
});

const RawWpNavigationSchema = z.object({
  items: z.array(RawWpNavItemSchema).optional(),
  header_cta: z
    .object({
      primary_href: z.string().optional(),
      primary_label_vi: z.string().optional(),
      primary_label_en: z.string().optional(),
      primary_label_zh: z.string().optional(),
      secondary_href: z.string().optional(),
      secondary_label_vi: z.string().optional(),
      secondary_label_en: z.string().optional(),
      secondary_label_zh: z.string().optional(),
    })
    .optional(),
  meta: z
    .object({
      tagline_vi: z.string().optional(),
      tagline_en: z.string().optional(),
      tagline_zh: z.string().optional(),
      phone: z.string().optional(),
      display_phone: z.string().optional(),
      email: z.string().optional(),
      address_vi: z.string().optional(),
      address_en: z.string().optional(),
      address_zh: z.string().optional(),
      map_url: z.string().optional(),
      coordinates_vi: z.string().optional(),
      coordinates_en: z.string().optional(),
      coordinates_zh: z.string().optional(),
      quick_link_href: z.string().optional(),
      quick_link_label_vi: z.string().optional(),
      quick_link_label_en: z.string().optional(),
      quick_link_label_zh: z.string().optional(),
    })
    .optional(),
  socials: z
    .array(
      z.object({
        id: z.string().optional(),
        label: z.string().optional(),
        url: z.string().optional(),
        enabled: z.boolean().optional(),
      }),
    )
    .optional(),
});

function parseNavigationResponse(raw: unknown): RawWpNavigationResponse | null {
  const parsed = RawWpNavigationSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/**
 * Fetches editable navigation settings from WordPress (`GET /wp-json/alize/v1/navigation`)
 * with L1 Next.js ISR and L2 Upstash Redis cache and full graceful fallback to local defaults.
 * @param locale - Active locale code used to pick localized navigation strings.
 * @returns Resolved navigation configuration for the requested locale.
 */
export async function getWpNavigation(locale: string): Promise<NavigationConfig> {
  const raw = await wpFetch('/wp-json/alize/v1/navigation', {
    tags: [WP_CACHE_TAGS.navigation],
    revalidate: 3600,
  });

  return mapNavigationResponse(parseNavigationResponse(raw), locale);
}
