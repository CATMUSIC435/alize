import { Footer } from '@/components/landing/Footer';
import { Header } from '@/components/landing/Header';
import { NinthSection } from '@/components/landing/NinthSection';
import { SandRipples } from '@/components/landing/SandRipples';
import { SmoothScroll } from '@/components/landing/SmoothScroll';
import { TenthSection } from '@/components/landing/TenthSection';
import { WaveDivider } from '@/components/ui/WaveDivider';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

type PolicySectionItem = {
  title: string;
  content: string;
};

export function PolicyPageTemplate(props: {
  jsonLd: Record<string, unknown>;
  breadcrumbHome: string;
  breadcrumbCurrent: string;
  heroBadge: string;
  heroHeading: string;
  heroSubtitle: string;
  lastUpdated: string;
  sections: PolicySectionItem[];
  contactBoxTitle: string;
  contactBoxDesc: string;
}) {
  const countDisplay = props.sections.length.toString().padStart(2, '0');

  return (
    <SmoothScroll>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(props.jsonLd) }}
      />
      <main className="bg-textured-sand relative min-h-screen w-full overflow-x-clip">
        <Header alwaysDark={true} />

        {/* Unified Alizé Hero Section */}
        <section className="relative w-full overflow-hidden bg-transparent pt-[16vh] pb-[4vh] md:pt-[20vh] md:pb-[6vh]">
          <SandRipples position="left" />
          <SandRipples position="right" />

          <div className="relative z-10 mx-auto mt-[4vh] flex w-full max-w-[1400px] flex-col justify-between px-6 md:px-12">
            {/* Breadcrumb Navigation */}
            <nav
              aria-label="Breadcrumb"
              className={`mb-6 flex items-center gap-2 text-[9px] font-bold tracking-[0.2em] text-[#151926]/60 uppercase sm:text-[10px] ${inter.className}`}
            >
              <Link href="/" className="transition-colors hover:text-[#8B7043]">
                {props.breadcrumbHome}
              </Link>
              <span className="text-[#8B7043]">/</span>
              <span className="text-[#8B7043]">{props.breadcrumbCurrent}</span>
            </nav>

            {/* Headline & Section Count */}
            <div className="flex w-full flex-row items-end justify-between gap-4 pb-4 md:pb-6">
              <div>
                <div className="mb-4 flex items-center gap-3 sm:mb-6">
                  <span className="flex h-2 w-2 items-center justify-center">
                    <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#8B7043] opacity-60" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-[#8B7043]" />
                  </span>
                  <span
                    className={`text-[10px] font-bold tracking-[0.28em] text-[#8B7043] uppercase md:text-xs ${inter.className}`}
                  >
                    ALIZÉ • {props.heroBadge}
                  </span>
                  <span className="h-[1px] w-12 bg-gradient-to-r from-[#8B7043] to-transparent md:w-20" />
                </div>

                <h1
                  className={`text-[8vw] leading-none font-normal tracking-tight text-[#151926] uppercase sm:text-[7vw] md:text-[76px] lg:text-[92px] xl:text-[104px] ${playfair.className}`}
                >
                  {props.heroHeading}
                </h1>
              </div>

              <span
                className={`block shrink-0 text-[8vw] leading-none font-light tracking-tighter text-[#8B7043]/30 sm:text-[7vw] md:text-[76px] lg:text-[92px] xl:text-[104px] ${playfair.className}`}
              >
                {countDisplay}
              </span>
            </div>

            {/* Hairline Divider & Subtitle Row */}
            <div className="mt-4 flex flex-col items-start gap-4 border-t border-[#151926]/15 pt-6 md:flex-row md:items-center md:justify-between">
              <p
                className={`max-w-2xl text-[10px] leading-relaxed font-medium tracking-[0.15em] text-[#151926]/75 uppercase sm:text-[11px] md:text-xs ${inter.className}`}
              >
                {props.heroSubtitle}
              </p>
              <span
                className={`text-[9px] font-bold tracking-[0.2em] text-[#8B7043] uppercase md:text-[10px] ${inter.className}`}
              >
                {props.lastUpdated}
              </span>
            </div>

            {/* Signature Ambient Wave Divider */}
            <div className="mt-8 md:mt-12">
              <WaveDivider color="#8B7043" className="text-[#8B7043]/15" />
            </div>
          </div>
        </section>

        {/* Policy Prose & Chamfered Contact Box */}
        <article className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-12 md:pb-36">
          <div className="max-w-4xl space-y-10 sm:space-y-12">
            {props.sections.map((section, idx) => (
              <section key={idx} className="space-y-3 border-b border-[#151926]/10 pb-8">
                <h2
                  className={`text-lg font-medium text-[#151926] uppercase sm:text-xl ${playfair.className}`}
                >
                  {section.title}
                </h2>
                <p
                  className={`text-xs leading-relaxed text-[#151926]/85 sm:text-sm md:text-[15px] ${inter.className}`}
                >
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <div
            className="mt-16 max-w-4xl bg-[#D6D3C8] p-[1px] shadow-sm drop-shadow-md sm:mt-20"
            style={{ clipPath: clipPathPolygon }}
          >
            <div
              className="bg-[#151926] p-8 text-[#FBF9F5] sm:p-10"
              style={{ clipPath: clipPathPolygon }}
            >
              <h3
                className={`text-lg font-medium text-white uppercase sm:text-xl ${playfair.className}`}
              >
                {props.contactBoxTitle}
              </h3>
              <p
                className={`mt-2 text-xs leading-relaxed text-[#FBF9F5]/80 sm:text-sm ${inter.className}`}
              >
                {props.contactBoxDesc}
              </p>
            </div>
          </div>
        </article>
      </main>

      <NinthSection />
      <TenthSection />
      <Footer />
    </SmoothScroll>
  );
}
