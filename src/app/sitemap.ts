import { setTimeout as delay } from 'node:timers/promises';
import type { MetadataRoute } from 'next';
import { APARTMENTS_DATA } from '@/data/apartments';
import { getLocalizedArticles } from '@/data/news';
import { routing } from '@/libs/I18nRouting';
import { getWpApartments, getWpNewsArticles } from '@/libs/wordpress/api';
import { getWpNavigation } from '@/libs/wordpress/navigation';
import { getBaseUrl, getI18nPath } from '@/utils/Helpers';

export const revalidate = 3600;

async function waitFallback<T>(fallback: T, timeoutMs: number, signal: AbortSignal): Promise<T> {
  try {
    return await delay(timeoutMs, fallback, { signal });
  } catch {
    return fallback;
  }
}

async function withTimeout<T>(promise: Promise<T>, fallback: T, timeoutMs = 2500): Promise<T> {
  const controller = new AbortController();
  try {
    return await Promise.race([promise, waitFallback(fallback, timeoutMs, controller.signal)]);
  } catch {
    return fallback;
  } finally {
    controller.abort();
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl().replace(/\/+$/u, '');
  const [apartments, newsArticles, navigation] = await Promise.all([
    withTimeout(getWpApartments(), APARTMENTS_DATA),
    withTimeout(getWpNewsArticles('vi'), getLocalizedArticles('vi')),
    withTimeout(getWpNavigation('vi'), null),
  ]);

  const enabledNavPaths = new Set((navigation?.items ?? []).map((item) => item.href));
  const managedNavPaths = new Set([
    '/apartments',
    '/floorplans',
    '/gallery',
    '/news',
    '/legal',
    '/sales-kit',
    '/faq',
    '/contact',
  ]);

  const allStaticRoutes: {
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  }[] = [
    { path: '', priority: 1, changeFrequency: 'daily' },
    { path: '/apartments', priority: 0.9, changeFrequency: 'daily' },
    { path: '/floorplans', priority: 0.9, changeFrequency: 'daily' },
    { path: '/gallery', priority: 0.85, changeFrequency: 'daily' },
    { path: '/news', priority: 0.85, changeFrequency: 'daily' },
    { path: '/contact', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/legal', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/sales-kit', priority: 0.75, changeFrequency: 'weekly' },
    { path: '/faq', priority: 0.75, changeFrequency: 'weekly' },
    { path: '/privacy', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/terms', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/regulations', priority: 0.6, changeFrequency: 'monthly' },
  ];
  const staticRoutes = allStaticRoutes.filter(
    (route) => !navigation || !managedNavPaths.has(route.path) || enabledNavPaths.has(route.path),
  );

  const formatUrl = (path: string, locale: string) => {
    const locPath = getI18nPath(path, locale);
    return locPath === '' ? `${baseUrl}/` : `${baseUrl}${locPath}`;
  };

  const createAlternates = (path: string) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, formatUrl(path, locale)]),
    );

    return {
      languages: {
        ...languages,
        'x-default': formatUrl(path, routing.defaultLocale),
      },
    };
  };

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.flatMap((route) =>
    routing.locales.map((locale) => ({
      url: formatUrl(route.path, locale),
      lastModified: new Date(),
      changeFrequency: route.changeFrequency,
      priority:
        locale === routing.defaultLocale
          ? route.priority
          : Number((route.priority * 0.95).toFixed(2)),
      alternates: createAlternates(route.path),
    })),
  );

  // Apartment detail entries for all locales
  const apartmentEntries: MetadataRoute.Sitemap = apartments.flatMap((apt) => {
    const routePath = `/apartments/${apt.id}`;
    return routing.locales.map((locale) => ({
      url: `${baseUrl}${getI18nPath(routePath, locale)}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: locale === routing.defaultLocale ? 0.8 : 0.75,
      alternates: createAlternates(routePath),
    }));
  });

  // News article entries for all locales
  const newsEntries: MetadataRoute.Sitemap = newsArticles.flatMap((article) => {
    const routePath = `/news/${article.slug}`;
    return routing.locales.map((locale) => ({
      url: `${baseUrl}${getI18nPath(routePath, locale)}`,
      lastModified: new Date(article.modifiedDate),
      changeFrequency: 'monthly' as const,
      priority: locale === routing.defaultLocale ? 0.8 : 0.75,
      alternates: createAlternates(routePath),
    }));
  });

  return [...staticEntries, ...apartmentEntries, ...newsEntries];
}
