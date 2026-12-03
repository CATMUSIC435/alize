import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PolicyPageTemplate } from '@/components/ui/PolicyPageTemplate';
import { getWpPolicyPage, getWpSiteSettings } from '@/libs/wordpress/api';
import { getRankMathSeo, mergeRankMathMetadata } from '@/libs/wordpress/seo';
import {
  buildApartmentComplexJsonLd,
  buildBreadcrumbJsonLd,
  formatSeoTitle,
  getI18nAlternates,
  getLocalizedKeywords,
  getNormalizedPageUrl,
  getOpenGraphLocales,
} from '@/utils/Seo';

type PrivacyPageProps = {
  params: Promise<{ locale: string }>;
};

/**
 * Generates SEO metadata for the Privacy Policy page.
 * @param props The route page parameters.
 * @returns Metadata object.
 */
export async function generateMetadata(props: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const [t, wpPage] = await Promise.all([
    getTranslations({ locale, namespace: 'PrivacyPage' }),
    getWpPolicyPage('privacy', locale),
  ]);
  const alternates = getI18nAlternates('/privacy', locale);
  const og = getOpenGraphLocales(locale);

  const title = t('meta_title');
  const description = t('meta_description');

  const fallbackMeta: Metadata = {
    title: formatSeoTitle(title),
    description,
    keywords: getLocalizedKeywords('privacy', locale),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'Alizé Residence Đà Nẵng',
      locale: og.locale,
      alternateLocale: og.alternateLocale,
      type: 'website',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1200',
          width: 1200,
          height: 630,
          alt: title,
          type: 'image/jpeg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1200',
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };

  if (locale === 'vi' && wpPage?.wpLink) {
    const rankMath = await getRankMathSeo(wpPage.wpLink, alternates.canonical);
    return mergeRankMathMetadata(fallbackMeta, rankMath);
  }

  return fallbackMeta;
}

/**
 * Dedicated Privacy Policy content page.
 * @param props Page parameters promise.
 * @returns The PrivacyPage component.
 */
export default async function PrivacyPage(props: PrivacyPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const [t, wpPage, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'PrivacyPage' }),
    getWpPolicyPage('privacy', locale),
    getWpSiteSettings(),
  ]);
  const sections = wpPage?.sections ?? [
    { title: t('section_1_title'), content: t('section_1_content') },
    { title: t('section_2_title'), content: t('section_2_content') },
    { title: t('section_3_title'), content: t('section_3_content') },
    { title: t('section_4_title'), content: t('section_4_content') },
  ];
  const canonicalUrl = getNormalizedPageUrl('/privacy', locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: t('meta_title'),
        description: t('meta_description'),
        inLanguage: locale,
        breadcrumb: buildBreadcrumbJsonLd([
          { name: t('breadcrumb_home'), item: getNormalizedPageUrl('', locale) },
          { name: t('breadcrumb_privacy'), item: canonicalUrl },
        ]),
      },
      buildApartmentComplexJsonLd({
        locale,
        overrides: {
          name: settings.name,
          telephone: settings.telephone,
          email: settings.email,
          address: settings.address,
        },
      }),
    ],
  };

  return (
    <PolicyPageTemplate
      jsonLd={jsonLd}
      breadcrumbHome={t('breadcrumb_home')}
      breadcrumbCurrent={t('breadcrumb_privacy')}
      heroBadge={wpPage?.heroBadge ?? t('hero_badge')}
      heroHeading={wpPage?.heroHeading ?? t('hero_heading')}
      heroSubtitle={wpPage?.heroSubtitle ?? t('hero_subtitle')}
      lastUpdated={wpPage?.lastUpdated ?? t('last_updated')}
      sections={sections}
      contactBoxTitle={wpPage?.contactBoxTitle ?? t('contact_box_title')}
      contactBoxDesc={wpPage?.contactBoxDesc ?? t('contact_box_desc')}
    />
  );
}
