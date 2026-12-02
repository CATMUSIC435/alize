import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ApartmentHero } from '@/components/apartments/ApartmentHero';
import { ApartmentList } from '@/components/apartments/ApartmentList';
import { ApartmentSidebar } from '@/components/apartments/ApartmentSidebar';
import { Footer } from '@/components/landing/Footer';
import { Header } from '@/components/landing/Header';
import { NinthSection } from '@/components/landing/NinthSection';
import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { TenthSection } from '@/components/landing/TenthSection';
import { getWpApartments } from '@/libs/wordpress/api';
import { getBaseUrl, getI18nPath } from '@/utils/Helpers';
import {
  getI18nAlternates,
  getLocalizedKeywords,
  getOpenGraphLocales,
  LOCAL_BUSINESS_CONFIG,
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
    title,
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
  const [t, apartments] = await Promise.all([
    getTranslations({ locale, namespace: 'ApartmentsPage' }),
    getWpApartments(locale),
  ]);

  const baseUrl = getBaseUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    inLanguage: locale,
    name: t('meta_title'),
    description: t('meta_description'),
    url: `${baseUrl}${getI18nPath('/apartments', locale)}`,
    mainEntity: {
      '@type': 'RealEstateAgent',
      name: LOCAL_BUSINESS_CONFIG.name,
      alternateName: LOCAL_BUSINESS_CONFIG.alternateName,
      telephone: LOCAL_BUSINESS_CONFIG.telephone,
      email: LOCAL_BUSINESS_CONFIG.email,
      url: baseUrl,
      image:
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
      priceRange: LOCAL_BUSINESS_CONFIG.priceRange,
      currenciesAccepted: LOCAL_BUSINESS_CONFIG.currenciesAccepted,
      paymentAccepted: LOCAL_BUSINESS_CONFIG.paymentAccepted,
      areaServed: LOCAL_BUSINESS_CONFIG.areaServed,
      hasMap: LOCAL_BUSINESS_CONFIG.hasMap,
      address: LOCAL_BUSINESS_CONFIG.address,
      geo: LOCAL_BUSINESS_CONFIG.geo,
      openingHoursSpecification: LOCAL_BUSINESS_CONFIG.openingHoursSpecification,
    },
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

        {/* Fixed Left Sidebar */}
        <ApartmentSidebar />

        {/* Hero Section with "APARTMENTS" */}
        <ApartmentHero />

        {/* Interactive List and Filters */}
        <ApartmentList apartments={apartments} />
      </main>

      <NinthSection />
      <TenthSection />
      <Footer />
    </SmoothScroll>
  );
}
