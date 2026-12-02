'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { inter, playfair } from '@/utils/Fonts';
import { RevealHeading, RevealLabel, RevealLine, RevealParagraph } from './RevealText';

export function ThirdSection() {
  const tRaw = useTranslations('Index');
  const { text, media } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));

  return (
    <section className="relative min-h-[600px] w-full overflow-hidden bg-[#151926] md:min-h-[800px] lg:h-screen">
      {/* Background Image */}
      <div className="absolute inset-0 h-full w-full">
        <Image
          src={media.thirdBgImage}
          alt="Hồ bơi vô cực tầm nhìn biển Mỹ Khê tại Alizé Residence Đà Nẵng"
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Top Fade matching the sand gradient to blend sections seamlessly */}
        <div className="pointer-events-none absolute top-0 left-0 z-10 h-24 w-full bg-gradient-to-b from-[#EBD0B3] via-[#EBD0B3]/40 to-transparent md:h-64"></div>
        {/* Soft Gradient Overlay for better text readability */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent"></div>
      </div>

      {/* Vision Content */}
      <div className="absolute right-6 bottom-12 left-6 z-10 flex flex-col items-start text-white sm:right-8 sm:bottom-16 sm:left-auto sm:max-w-[85%] md:right-16 md:bottom-24 md:max-w-4xl">
        <RevealHeading
          as="h2"
          align="left"
          text={t('pool_quote_title')}
          className={`text-2xl leading-tight font-medium tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[54px] ${playfair.className}`}
        />
        <RevealParagraph
          text={t('pool_quote_desc')}
          delay={0.25}
          className={`mt-3 max-w-2xl text-base leading-relaxed font-light text-white/90 sm:text-xl md:mt-5 md:text-2xl ${playfair.className}`}
        />
        <div className="mt-5 flex items-center gap-3.5 md:mt-7">
          <RevealLine
            direction="horizontal"
            className="h-[1px] w-8 bg-white/50 md:w-12"
            delay={0.4}
          />
          <a
            href={media.thirdAuthorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-xs font-normal tracking-[0.2em] text-white/80 uppercase transition-opacity hover:underline hover:opacity-100 sm:text-sm ${inter.className}`}
          >
            <RevealLabel text={t('pool_quote_author')} delay={0.45} align="left" />
          </a>
        </div>
      </div>
    </section>
  );
}
