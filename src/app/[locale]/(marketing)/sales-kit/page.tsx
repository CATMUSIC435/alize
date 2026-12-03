import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Footer } from '@/components/landing/Footer';
import { Header } from '@/components/landing/Header';
import { NinthSection } from '@/components/landing/NinthSection';
import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { TenthSection } from '@/components/landing/TenthSection';
import { SalesKitHero } from '@/components/sales/SalesKitHero';
import { SalesKitViewer } from '@/components/sales/SalesKitViewer';
import { getWpSalesKitItems, getWpSiteSettings } from '@/libs/wordpress/api';
import {
  buildApartmentComplexJsonLd,
  buildBreadcrumbJsonLd,
  formatSeoTitle,
  getI18nAlternates,
  getLocalizedKeywords,
  getNormalizedPageUrl,
  getOpenGraphLocales,
} from '@/utils/Seo';

type SalesKitPageProps = {
  params: Promise<{ locale: string }>;
};

/**
 * Generates SEO metadata for the Sales Kit page.
 * @param props Page parameters promise.
 * @returns Metadata object.
 */
export async function generateMetadata(props: SalesKitPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'SalesKitPage' });
  const alternates = getI18nAlternates('/sales-kit', locale);
  const og = getOpenGraphLocales(locale);

  const title = t('meta_title');
  const description = t('meta_description');

  return {
    title: formatSeoTitle(title),
    description,
    keywords: getLocalizedKeywords('sales', locale),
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
          url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=85&w=1200',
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
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=85&w=1200',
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
}

/**
 * Dedicated Sales Kit & Brochures page for Alizé Residence.
 * @param props Page properties containing params promise.
 * @returns The SalesKitPage component.
 */
export default async function SalesKitPage(props: SalesKitPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const [t, items, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'SalesKitPage' }),
    getWpSalesKitItems(locale),
    getWpSiteSettings(),
  ]);
  const canonicalUrl = getNormalizedPageUrl('/sales-kit', locale);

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
          { name: t('breadcrumb_sales'), item: canonicalUrl },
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
    <SmoothScroll>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="bg-textured-sand relative min-h-screen w-full">
        {/* Fixed Top Header (Shared from main layout) */}
        <Header alwaysDark={true} />

        {/* Hero Section with Wave & Sand Ripple Lines */}
        <SalesKitHero itemCount={items.length} />

        {/* Sales Kit Downloads, Pricing, and Cash Flow Hub */}
        <SalesKitViewer items={items} />
      </main>

      {/* Signature Alizé bottom sections */}
      <NinthSection />
      <TenthSection />
      <Footer />
    </SmoothScroll>
  );
}
