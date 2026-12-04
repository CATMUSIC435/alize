import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ApartmentDetail } from '@/components/apartments/ApartmentDetail';
import { SimilarApartments } from '@/components/apartments/SimilarApartments';
import { Footer } from '@/components/landing/Footer';
import { Header } from '@/components/landing/Header';
import { NinthSection } from '@/components/landing/NinthSection';
import { SeventhSection } from '@/components/landing/SeventhSection';
import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { TenthSection } from '@/components/landing/TenthSection';
import {
  getWpApartmentById,
  getWpApartmentIds,
  getWpApartments,
  getWpSiteSettings,
} from '@/libs/wordpress/api';
import { getRankMathSeo, mergeRankMathMetadata } from '@/libs/wordpress/seo';
import {
  buildApartmentComplexJsonLd,
  buildBreadcrumbJsonLd,
  formatSeoTitle,
  getI18nAlternates,
  getNormalizedPageUrl,
  getOpenGraphLocales,
  LOCAL_BUSINESS_CONFIG,
} from '@/utils/Seo';

export const revalidate = 3600;

type ApartmentDetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateStaticParams() {
  const ids = await getWpApartmentIds();
  return ids.map((id) => ({ id }));
}

function getApartmentKeywords(locale: string, number: string, bedrooms: number): string[] {
  if (locale === 'vi') {
    return [
      `Căn hộ ${number}`,
      `Căn hộ Alizé ${number}`,
      `Căn hộ ${bedrooms} phòng ngủ Mỹ Khê`,
      'Căn hộ mặt biển Mỹ Khê',
      'Dự án Alizé Đà Nẵng',
    ];
  }

  if (locale === 'zh') {
    return [
      `No. ${number} 公寓`,
      `Alizé Residence ${number}`,
      `岘港 ${bedrooms} 居室海景房`,
      '美溪海滩一线海景豪宅',
      '岘港 Alizé 豪华公寓',
    ];
  }

  return [
    `Apartment ${number}`,
    `Apartment ${number} Alizé`,
    `${bedrooms} bedroom beachfront condo Da Nang`,
    'Alizé Residence Da Nang',
    'Luxury My Khe beach apartment',
  ];
}

export async function generateMetadata(props: ApartmentDetailPageProps) {
  const { locale, id } = await props.params;
  const apartment = await getWpApartmentById(id, locale);

  if (!apartment) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'ApartmentDetailPage' });
  const title = t('meta_title', { number: apartment.number, area: apartment.area });
  const description = t('meta_description', {
    number: apartment.number,
    bedrooms: apartment.bedrooms,
    area: apartment.area,
  });
  const alternates = getI18nAlternates(`/apartments/${id}`, locale);
  const og = getOpenGraphLocales(locale);
  const keywords = getApartmentKeywords(locale, apartment.number, apartment.bedrooms);

  const fallbackMeta = {
    title: formatSeoTitle(title),
    description,
    keywords,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'Alizé Residence Đà Nẵng',
      locale: og.locale,
      alternateLocale: og.alternateLocale,
      type: 'article' as const,
      images: [
        {
          url: apartment.image,
          width: 1200,
          height: 630,
          alt: title,
          type: 'image/jpeg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [apartment.image],
    },
  };

  if (locale === 'vi' && apartment.wpLink) {
    const rankMath = await getRankMathSeo(apartment.wpLink, alternates.canonical);
    return mergeRankMathMetadata(fallbackMeta, rankMath);
  }

  return fallbackMeta;
}

export default async function ApartmentDetailPage(props: ApartmentDetailPageProps) {
  const { locale, id } = await props.params;
  setRequestLocale(locale);

  const [apartment, allApartments, settings] = await Promise.all([
    getWpApartmentById(id, locale),
    getWpApartments(locale),
    getWpSiteSettings(),
  ]);

  if (!apartment) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: 'ApartmentDetailPage' });
  const pageTitle = t('meta_title', { number: apartment.number, area: apartment.area });
  const pageDescription = t('meta_description', {
    number: apartment.number,
    bedrooms: apartment.bedrooms,
    area: apartment.area,
  });

  const routePath = `/apartments/${id}`;
  const canonicalUrl = getNormalizedPageUrl(routePath, locale);
  const rankMath =
    locale === 'vi' && apartment.wpLink
      ? await getRankMathSeo(apartment.wpLink, canonicalUrl)
      : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: rankMath?.title ?? pageTitle,
        description: rankMath?.description ?? pageDescription,
        inLanguage: locale,
        breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
      },
      {
        '@type': 'Apartment',
        '@id': `${canonicalUrl}#apartment`,
        inLanguage: locale,
        name: rankMath?.title ?? pageTitle,
        description: rankMath?.description ?? pageDescription,
        url: canonicalUrl,
        numberOfBedrooms: apartment.bedrooms,
        numberOfRooms: apartment.bedrooms + 1,
        floorSize: {
          '@type': 'QuantitativeValue',
          value: apartment.area,
          unitCode: 'MTK',
        },
        address: {
          ...LOCAL_BUSINESS_CONFIG.address,
          streetAddress: settings.address,
        },
        geo: LOCAL_BUSINESS_CONFIG.geo,
        containedInPlace: buildApartmentComplexJsonLd({
          locale,
          overrides: {
            name: settings.name,
            telephone: settings.telephone,
            email: settings.email,
            address: settings.address,
          },
        }),
        amenityFeature: [
          {
            '@type': 'LocationFeatureSpecification',
            name: 'Terrace',
            value: Boolean(apartment.terrace),
          },
          {
            '@type': 'LocationFeatureSpecification',
            name: 'Garden',
            value: Boolean(apartment.garden),
          },
        ],
        image: apartment.gallery?.length ? apartment.gallery : [apartment.image],
      },
      buildBreadcrumbJsonLd(
        [
          { name: t('breadcrumb_home'), item: getNormalizedPageUrl('', locale) },
          { name: t('breadcrumb_apartments'), item: getNormalizedPageUrl('/apartments', locale) },
          { name: `No. ${apartment.number}`, item: canonicalUrl },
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
      {rankMath?.customJsonLdScripts.map((schema, idx) => (
        <script key={idx} type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      ))}
      <main className="bg-textured-sand relative min-h-screen w-full">
        <Header alwaysDark={true} />
        <ApartmentDetail data={apartment} />
        <SeventhSection />
        <SimilarApartments currentId={apartment.id} apartments={allApartments} />
      </main>
      <NinthSection />
      <TenthSection />
      <Footer />
    </SmoothScroll>
  );
}
