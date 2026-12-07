'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import type { ApartmentData } from '@/data/apartments';
import { formatApartmentFloor } from '@/data/apartments';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';

export function ApartmentCard(props: { data: ApartmentData }) {
  const t = useTranslations('Index');
  const tAlt = useTranslations('MediaAlt');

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
        return typ;
      }
    }
  };

  const floorLabel = formatApartmentFloor({
    floor: props.data.floor,
    formatNumberedFloor: (f) => t('floor_label', { floor: f }),
    penthouseLabel: t('floor_penthouse'),
    groundLabel: t('floor_ground'),
  });

  return (
    <Link
      href={`/apartments/${props.data.id}`}
      className="shadow-era-hover group relative block w-full cursor-pointer transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 active:scale-[0.985]"
    >
      <div
        className="h-full w-full bg-[#0D2D40]/14 p-[1px] transition-colors duration-500 group-hover:bg-[#4D9694]/65"
        style={{ clipPath: clipPathPolygon }}
      >
        <div
          className="flex h-full w-full flex-col items-center justify-between bg-[#F8F5EE] p-8 transition-colors duration-500 group-hover:bg-[#FFFFFF] md:p-12"
          style={{ clipPath: clipPathPolygon }}
        >
          {/* TOP SECTION */}
          <div className="mb-10 flex w-full flex-col items-center text-center">
            <h3
              className={`mb-2 text-[11px] font-bold tracking-[0.2em] text-[#0D2D40] uppercase transition-colors duration-300 group-hover:text-[#356963] md:text-xs ${inter.className}`}
            >
              {getTypologyLabel(props.data.typology)}
            </h3>
            <p
              className={`text-[9px] tracking-[0.2em] text-[#0D2D40]/60 uppercase md:text-[10px] ${inter.className}`}
            >
              {t('completion')}: {props.data.completion}
            </p>
          </div>

          {/* IMAGE SECTION */}
          <div className="relative mb-10 aspect-[4/3] w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
            <Image
              src={props.data.image}
              alt={tAlt('apartment_card', { number: props.data.number, area: props.data.area })}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-contain"
              unoptimized
            />
          </div>

          {/* BOTTOM SECTION */}
          <div className="mt-auto flex w-full flex-col items-center text-center">
            <p
              className={`mb-6 text-[9px] font-bold tracking-[0.2em] text-[#0D2D40] uppercase md:text-[10px] ${inter.className}`}
            >
              Nº {props.data.number} <span className="mx-2 opacity-50">.</span> {t('block')}{' '}
              {props.data.block} <span className="mx-2 opacity-50">.</span> {floorLabel}
            </p>

            <h2 className={`mb-4 text-4xl text-[#0D2D40] md:text-5xl ${playfair.className}`}>
              {props.data.bedrooms}{' '}
              <span className="font-sans text-[0.4em] tracking-[0.2em] uppercase">{t('bed')}</span>{' '}
              <span className="mx-2 text-[0.8em] font-light opacity-30">/</span> {props.data.area}{' '}
              M²
            </h2>

            {props.data.terrace ? (
              <p
                className={`text-[10px] font-bold tracking-[0.2em] text-[#356963] uppercase md:text-[11px] ${inter.className}`}
              >
                + {props.data.terrace} M² {t('terrace')}
              </p>
            ) : (
              <p
                className={`text-[10px] font-medium tracking-[0.16em] text-[#0D2D40]/55 uppercase md:text-[11px] ${inter.className}`}
              >
                {t('terrace_on_request')}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
