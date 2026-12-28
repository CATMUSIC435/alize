'use client';

import { useTranslations } from 'next-intl';
import type { ApartmentData } from '@/data/apartments';
import { APARTMENTS_DATA } from '@/data/apartments';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';
import { ApartmentCard } from './ApartmentCard';

export function SimilarApartments({
  currentId,
  apartments,
}: {
  currentId: string;
  apartments?: ApartmentData[];
}) {
  const t = useTranslations('Index');
  const source = apartments && apartments.length > 0 ? apartments : APARTMENTS_DATA;

  const getTypologyLabel = (typ: string) => {
    switch (typ) {
      case 'GROUND_FLOOR_BASEMENT': {
        return t('ground_floor_basement');
      }
      case 'FIRST_FLOOR': {
        return t('first_floor');
      }
      case 'PENTHOUSE': {
        return t('penthouse');
      }
      default: {
        return t('all');
      }
    }
  };

  const similarApts = source.filter((apt) => apt.id !== currentId).slice(0, 4);

  return (
    <section className="bg-textured-sand relative z-20 w-full [border-top-left-radius:50vw] [border-top-right-radius:50vw] pt-[15vh] pb-32 text-[#0D2D40] md:pt-[15vw] md:pb-48">
      {/* SIMILAR OPTIONS Title */}
      <div className="mb-24 flex w-full flex-col items-center px-6 text-center md:mb-32">
        <h2
          className={`flex flex-col items-center text-[8vw] leading-[1.14] font-normal tracking-[0.02em] text-[#0D2D40] uppercase md:text-[6.2vw] ${playfair.className}`}
        >
          {t('similar_options')}
        </h2>

        <div className="mt-16 h-24 w-[1px] bg-[#0D2D40]/25 md:mt-24 md:h-32"></div>

        <p
          className={`mt-16 max-w-sm text-[11px] font-bold tracking-widest text-[#0D2D40]/85 uppercase md:mt-24 md:text-xs ${inter.className}`}
        >
          {t('other_apartments_suit')
            .split('\n')
            .map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
        </p>
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-6 md:px-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-12">
          {similarApts.map((apt) => (
            <ApartmentCard
              key={apt.id}
              data={{ ...apt, typology: getTypologyLabel(apt.typology) }}
            />
          ))}
        </div>

        <div className="mt-24 flex justify-center">
          <Link
            href="/apartments"
            className={`inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#0D2D40] px-12 py-4 text-[11px] font-bold tracking-[0.18em] text-[#0D2D40] uppercase transition-colors duration-300 hover:bg-[#0D2D40] hover:text-[#F0EBE1] md:text-xs ${inter.className}`}
          >
            {t('view_all')}
          </Link>
        </div>
      </div>
    </section>
  );
}
