import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import dynamic from 'next/dynamic';
import { BackgroundAnimation } from '@/components/landing/BackgroundAnimation';
import { Header } from '@/components/landing/Header';
import { HotspotLayer } from '@/components/landing/HotspotLayer';
import { ProjectWaveOverview } from '@/components/landing/ProjectWaveOverview';
import { ScrollIndicator } from '@/components/landing/ScrollIndicator';
import { ScrollManager } from '@/components/landing/ScrollManager';
import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { TypographyOverlay } from '@/components/landing/TypographyOverlay';
import { HomeProvider } from '@/components/providers/HomeProvider';
import { getWpSiteSettings } from '@/libs/wordpress/api';
import { getWpHomeContent } from '@/libs/wordpress/home';
import { getWpNavigation } from '@/libs/wordpress/navigation';
import { getBaseUrl } from '@/utils/Helpers';
import {
  buildApartmentComplexJsonLd,
  buildOrganizationJsonLd,
  formatSeoTitle,
  getI18nAlternates,
  getLocalizedKeywords,
  getOpenGraphLocales,
} from '@/utils/Seo';

export const revalidate = 3600;

// Dynamically import below-the-fold heavy Client Components
const ArchitectureSplit = dynamic(async () => {
  const mod = await import('@/components/landing/ArchitectureSplit');
  return mod.ArchitectureSplit;
});
const SecondSection = dynamic(async () => {
  const mod = await import('@/components/landing/SecondSection');
  return mod.SecondSection;
});
const ThirdSection = dynamic(async () => {
  const mod = await import('@/components/landing/ThirdSection');
  return mod.ThirdSection;
});
const FourthSection = dynamic(async () => {
  const mod = await import('@/components/landing/FourthSection');
  return mod.FourthSection;
});
const FifthSection = dynamic(async () => {
  const mod = await import('@/components/landing/FifthSection');
  return mod.FifthSection;
});
const SixthSection = dynamic(async () => {
  const mod = await import('@/components/landing/SixthSection');
  return mod.SixthSection;
});
const SeventhSection = dynamic(async () => {
  const mod = await import('@/components/landing/SeventhSection');
  return mod.SeventhSection;
});
const EighthSection = dynamic(async () => {
  const mod = await import('@/components/landing/EighthSection');
  return mod.EighthSection;
});
const NinthSection = dynamic(async () => {
  const mod = await import('@/components/landing/NinthSection');
  return mod.NinthSection;
});
const TenthSection = dynamic(async () => {
  const mod = await import('@/components/landing/TenthSection');
  return mod.TenthSection;
});
const HomeLeadSection = dynamic(async () => {
  const mod = await import('@/components/landing/HomeLeadSection');
  return mod.HomeLeadSection;
});
const Footer = dynamic(async () => {
  const mod = await import('@/components/landing/Footer');
  return mod.Footer;
});

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  const [t, home] = await Promise.all([
    getTranslations({ locale, namespace: 'Index' }),
    getWpHomeContent(locale),
  ]);
  const og = getOpenGraphLocales(locale);
  const alternates = getI18nAlternates('', locale);
  const metaTitle = home.copy.meta_title ?? t('meta_title');
  const metaDescription = home.copy.meta_description ?? t('meta_description');
  const { ogImage } = home.media;

  return {
    title: formatSeoTitle(metaTitle),
    description: metaDescription,
    keywords: getLocalizedKeywords('home', locale),
    alternates,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: alternates.canonical,
      siteName: 'Alizé Residence Đà Nẵng',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: metaTitle,
        },
      ],
      locale: og.locale,
      alternateLocale: og.alternateLocale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: [ogImage],
    },
  };
}

export default async function EraResidencePage(props: { params: Promise<{ locale: string }> }) {
  // Required by next-intl for SSR routing
  const { locale } = await props.params;
  setRequestLocale(locale);
  const [t, home, settings, navigation] = await Promise.all([
    getTranslations({ locale, namespace: 'Index' }),
    getWpHomeContent(locale),
    getWpSiteSettings(),
    getWpNavigation(locale),
  ]);
  const h = (key: string, fallback: string) => home.copy[key] ?? fallback;

  const baseUrl = getBaseUrl().replace(/\/+$/u, '');
  const sameAs = navigation.socials.filter((s) => s.enabled).map((s) => s.url);
  const localSeoOverrides = {
    name: settings.name,
    telephone: settings.telephone,
    email: settings.email,
    address: settings.address,
    image: home.media.ogImage,
    sameAs,
  };

  // AIO & Local SEO Optimization: Unified Knowledge Graph JSON-LD synced with WordPress NAP
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: settings.name,
        alternateName: 'Alizé Residence Da Nang',
        description: h('meta_description', t('meta_description')),
        inLanguage: ['vi', 'en', 'zh'],
        publisher: { '@id': `${baseUrl}/#organization` },
      },
      buildOrganizationJsonLd(localSeoOverrides),
      buildApartmentComplexJsonLd({
        locale,
        description: h('meta_description', t('meta_description')),
        overrides: localSeoOverrides,
        containsPlace: [
          {
            '@type': 'Apartment',
            name: h('slide_1_title', t('slide_1_title')),
            description: h('slide_1_desc', t('slide_1_desc')),
            numberOfRooms: 3,
            floorSize: {
              '@type': 'QuantitativeValue',
              value: 202,
              unitCode: 'MTK',
            },
          },
          {
            '@type': 'Apartment',
            name: h('slide_2_title', t('slide_2_title')),
            description: h('slide_2_desc', t('slide_2_desc')),
            numberOfRooms: 3,
            floorSize: {
              '@type': 'QuantitativeValue',
              value: 243,
              unitCode: 'MTK',
            },
          },
          {
            '@type': 'Apartment',
            name: h('slide_3_title', t('slide_3_title')),
            description: h('slide_3_desc', t('slide_3_desc')),
            numberOfRooms: 4,
            floorSize: {
              '@type': 'QuantitativeValue',
              value: 300,
              unitCode: 'MTK',
            },
          },
        ],
      }),
    ],
  };

  return (
    <HomeProvider content={home}>
      <SmoothScroll>
        <ScrollManager />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ScrollIndicator />

        {/*
        Semantic HTML Fix: Wrap all primary page content in <main> 
        The hero section is now <header> within the page 
      */}
        <main id="alize-scroll-root" className="relative w-full max-w-full">
          <header
            data-nav-theme="light"
            className="relative h-[165vh] w-full max-w-full overflow-x-clip md:h-[200vh]"
          >
            {/* Background is globally fixed to stay behind all sections */}
            <BackgroundAnimation />

            {/* Sticky UI Container - Acts like viewport for parallax elements */}
            <div className="sticky top-0 h-[100dvh] h-[100vh] w-full overflow-hidden">
              <ProjectWaveOverview />
              <HotspotLayer />
            </div>

            {/* Fixed Top Header */}
            <Header />

            {/* Scrolling Content - Absolute positioned relative to header so it scrolls up naturally */}
            <div className="pointer-events-none absolute top-0 left-0 w-full">
              <TypographyOverlay />
            </div>
          </header>

          {/* Second Section: Three Reasons to Choose Era */}
          <SecondSection />

          {/* Third Section: Luxury Pool and Quote */}
          <ThirdSection />

          {/* Fourth Section: Horizontal Scroll */}
          <FourthSection />

          {/* Fifth Section: Fake Clouds Marquee */}
          <FifthSection />

          {/* Sixth Section: Slider and Text */}
          <SixthSection />

          {/* Seventh Section: Gated Community / Pool */}
          <SeventhSection />

          {/* Eighth Section: The Space To Live In */}
          <EighthSection />

          {/* Architecture Split Section */}
          <ArchitectureSplit />

          {/* Ninth Section: Developer & Sales Info */}
          <NinthSection />

          {/* Tenth Section: Perfect Sea Views Parallax */}
          <TenthSection />

          {/* Direct Homepage Lead Capture Section */}
          <HomeLeadSection />
        </main>

        {/* Footer should semantically live outside of <main> */}
        <Footer />
      </SmoothScroll>
    </HomeProvider>
  );
}
