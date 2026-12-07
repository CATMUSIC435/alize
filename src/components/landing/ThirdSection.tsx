'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { lexendPeta, playfair } from '@/utils/Fonts';
import { RevealHeading, RevealLabel, RevealLine, RevealParagraph } from './RevealText';

export function ThirdSection() {
  const tRaw = useTranslations('Index');
  const tAlt = useTranslations('MediaAlt');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));

  return (
    <section
      data-nav-theme="light"
      className="relative min-h-[600px] w-full overflow-hidden bg-[#0D2D40] md:min-h-[800px] lg:h-screen"
    >
      {/* Background Image */}
      <div className="absolute inset-0 h-full w-full">
        <Image
          src={media.thirdBgImage}
          alt={tAlt('infinity_pool')}
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Top Fade matching SecondSection's Alizé Mist Breeze #B2D4CD */}
        <div className="pointer-events-none absolute top-0 left-0 z-10 h-24 w-full bg-gradient-to-b from-[#B2D4CD] via-[#B2D4CD]/35 to-transparent md:h-48"></div>
        {/* Sunlit bottom-focused vignette preserving crisp daylight ocean clarity */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0D2D40]/72 via-[#0D2D40]/12 to-transparent"></div>
      </div>

      {/* Vision Content */}
      <div className="absolute right-6 bottom-12 left-6 z-10 flex flex-col items-start text-white sm:right-8 sm:bottom-16 sm:left-auto sm:max-w-[85%] md:right-16 md:bottom-24 md:max-w-4xl">
        <RevealHeading
          as="h2"
          align="left"
          text={t('pool_quote_title')}
          className={`text-2xl leading-tight font-normal tracking-[0.015em] text-white uppercase sm:text-4xl md:text-5xl lg:text-[56px] ${playfair.className}`}
        />
        <RevealParagraph
          text={t('pool_quote_desc')}
          delay={0.22}
          className={`mt-3 max-w-2xl text-base leading-relaxed font-normal text-[#F0EBE1]/92 sm:text-xl md:mt-5 md:text-2xl ${playfair.className}`}
        />
        <div className="mt-5 flex items-center gap-3.5 md:mt-7">
          <RevealLine
            direction="horizontal"
            className="h-[1px] w-8 bg-[#B2D4CD]/75 md:w-12"
            delay={0.36}
          />
          <a
            href={media.thirdAuthorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-[10px] font-medium tracking-[0.12em] text-[#B2D4CD] uppercase transition-opacity hover:underline hover:opacity-100 sm:text-[11px] ${lexendPeta.className}`}
          >
            <RevealLabel text={t('pool_quote_author')} delay={0.4} align="left" />
          </a>
        </div>
      </div>
    </section>
  );
}
