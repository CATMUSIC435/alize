'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const ctaPolygon =
  'polygon(20px 0, calc(100% - 20px) 0, 100% 20px, 100% calc(100% - 20px), calc(100% - 20px) 100%, 20px 100%, 0 calc(100% - 20px), 0 20px)';

export function FloorplanDownloadCta() {
  const t = useTranslations('FloorplansPage');

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-12 md:pb-32">
      <div className="bg-[#0D2D40]/16 p-[1px] shadow-2xl" style={{ clipPath: ctaPolygon }}>
        <div
          className="relative overflow-hidden bg-[#0D2D40] p-8 text-[#F0EBE1] sm:p-12 md:p-16"
          style={{ clipPath: ctaPolygon }}
        >
          {/* Subtle Ambient Mist Glow */}
          <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(178,212,205,0.16)_0%,transparent_70%)]" />

          <div className="relative z-10 max-w-3xl">
            <span
              className={`text-[11px] font-bold tracking-[0.22em] text-[#B2D4CD] uppercase md:text-xs ${inter.className}`}
            >
              {t('cta_badge')}
            </span>
            <h3
              className={`mt-3 text-3xl font-normal tracking-tight uppercase sm:text-4xl md:text-5xl ${playfair.className}`}
            >
              {t('cta_title')}
            </h3>
            <p
              className={`mt-4 text-sm leading-relaxed text-[#F0EBE1]/85 sm:text-base ${inter.className}`}
            >
              {t('cta_description')}
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/contact"
                className="flex min-h-[48px] items-center justify-center rounded-lg border border-[#B2D4CD] bg-[#B2D4CD] px-8 py-4 text-xs font-bold tracking-[0.18em] text-[#0D2D40] uppercase shadow-lg transition-all hover:bg-white"
              >
                {t('cta_button')}
              </Link>
              <a
                href="tel:+84965355355"
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/8 px-6 py-4 text-xs font-bold tracking-[0.18em] text-[#F0EBE1] uppercase backdrop-blur-md transition-colors hover:border-[#B2D4CD] hover:text-[#B2D4CD]"
              >
                <span>HOTLINE VIP:</span>
                <span className="text-[#B2D4CD]">+84 (965) 355-355</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
