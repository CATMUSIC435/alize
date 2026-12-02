import * as z from 'zod';
import type { HomeContent, RawWpHomeResponse } from '@/data/home';
import { mapHomeResponse } from '@/data/home';
import { WP_CACHE_TAGS, wpFetch } from './client';

const RawWpHomeSlideSchema = z.object({
  bedrooms: z.string().optional(),
  area: z.string().optional(),
  image: z.string().optional(),
});

const RawWpHomeResponseSchema = z.object({
  copy: z
    .object({
      vi: z.record(z.string(), z.string()).optional(),
      en: z.record(z.string(), z.string()).optional(),
      zh: z.record(z.string(), z.string()).optional(),
    })
    .optional(),
  media: z
    .object({
      og_image: z.string().optional(),
      second_slider_images: z.array(z.string()).optional(),
      third_bg_image: z.string().optional(),
      third_author_url: z.string().optional(),
      fourth_parallax_image: z.string().optional(),
      fifth_landmark_images: z.array(z.string()).optional(),
      sixth_slides: z.array(RawWpHomeSlideSchema).optional(),
      seventh_bg_images: z.array(z.string()).optional(),
      eighth_terrace_image: z.string().optional(),
      eighth_balcony_image: z.string().optional(),
      eighth_slider_images: z.array(z.string()).optional(),
      architecture_split_image: z.string().optional(),
      tenth_bg_image: z.string().optional(),
    })
    .optional(),
});

/**
 * Server-side fetcher for Home Page copy (VI/EN/ZH) & media from WordPress (`GET /wp-json/alize/v1/home`)
 * backed by L1 Next.js ISR + L2 Upstash Redis cache with seamless fallback to local i18n/media defaults.
 * @param locale Active locale code (`vi`, `en`, or `zh`).
 * @returns Normalized home page copy and media configuration.
 */
export async function getWpHomeContent(locale: string): Promise<HomeContent> {
  const remote = await wpFetch('/wp-json/alize/v1/home', {
    tags: [WP_CACHE_TAGS.home],
    revalidate: 3600,
  });

  const parsed = RawWpHomeResponseSchema.safeParse(remote);
  const payload: RawWpHomeResponse | null = parsed.success ? parsed.data : null;

  return mapHomeResponse(payload, locale);
}
