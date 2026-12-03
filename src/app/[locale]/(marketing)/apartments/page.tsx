import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ApartmentHero } from '@/components/apartments/ApartmentHero';
import { ApartmentList } from '@/components/apartments/ApartmentList';
import { Footer } from '@/components/landing/Footer';
import { Header } from '@/components/landing/Header';
import { NinthSection } from '@/components/landing/NinthSection';
import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { TenthSection } from '@/components/landing/TenthSection';
import { getWpApartments, getWpSiteSettings } from '@/libs/wordpress/api';
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  formatSeoTitle,
  getI18nAlternates,
  getLocalizedKeywords,
  getNormalizedPageUrl,
  getOpenGraphLocales,
} from '@/utils/Seo';

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'ApartmentsPage' });

  const title = t('meta_title');
  const description = t('meta_description');
  const alternates = getI18nAlternates('/apartments', locale);
  const og = getOpenGraphLocales(locale);

  return {
    title: formatSeoTitle(title),
    description,
    keywords: getLocalizedKeywords('apartments', locale),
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
          url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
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
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
      ],
    },
  };
}

export default async function ApartmentsPage(props: { params: Promise<{ locale: string }> }) {
  // Required by next-intl for SSR routing
  const { locale } = await props.params;
  setRequestLocale(locale);
  const [t, tMenu, apartments, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'ApartmentsPage' }),
    getTranslations({ locale, namespace: 'Menu' }),
    getWpApartments(locale),
    getWpSiteSettings(),
  ]);

  const canonicalUrl = getNormalizedPageUrl('/apartments', locale);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#webpage`,
        inLanguage: locale,
        name: t('meta_title'),
        description: t('meta_description'),
        url: canonicalUrl,
        breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
        mainEntity: buildOrganizationJsonLd({
          name: settings.name,
          telephone: settings.telephone,
          email: settings.email,
          address: settings.address,
          image:
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
        }),
      },
      buildBreadcrumbJsonLd(
        [
          { name: tMenu('home'), item: getNormalizedPageUrl('', locale) },
          { name: tMenu('apartments'), item: canonicalUrl },
        ],
        `${canonicalUrl}#breadcrumb`,
      ),
    ],
  };

  return (
    <SmoothScroll>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="bg-textured-sand relative min-h-screen w-full">
        {/* Fixed Top Header (shared from main page) */}
        <Header alwaysDark={true} />

        {/* Hero Section with dynamic apartment count */}
        <ApartmentHero totalCount={apartments.length} />

        {/* Interactive List and Filters */}
        <ApartmentList apartments={apartments} />
      </main>

      <NinthSection />
      <TenthSection />
      <Footer />
    </SmoothScroll>
  );
}
