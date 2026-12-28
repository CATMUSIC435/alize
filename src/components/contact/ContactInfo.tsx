'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

const googleMapsUrl = 'https://maps.google.com/?q=16.0617,108.2435';

/**
 * Information card displaying concierge contacts, sales gallery location, and map.
 *
 * @returns The contact information card.
 */
export function ContactInfo() {
  const t = useTranslations('ContactPage');
  const [isInteractiveMapLoaded, setIsInteractiveMapLoaded] = useState(false);

  return (
    <aside aria-label="Contact Information" className="w-full lg:sticky lg:top-32">
      <div className="w-full drop-shadow-md filter">
        <div className="bg-[#0D2D40]/14 p-[1px]" style={{ clipPath: clipPathPolygon }}>
          <div
            className="flex flex-col bg-[#F8F5EE] p-6 sm:p-10"
            style={{ clipPath: clipPathPolygon }}
          >
            {/* Title */}
            <div className="border-b border-[#0D2D40]/10 pb-6">
              <span
                className={`text-[9px] font-semibold tracking-[0.16em] text-[#356963] uppercase md:text-[10px] ${lexendPeta.className}`}
              >
                ALIZÉ CONCIERGE
              </span>
              <h2
                className={`mt-2 text-2xl font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl ${playfair.className}`}
              >
                {t('info_card_title')}
              </h2>
            </div>

            {/* Contact Details List */}
            <div className="flex flex-col space-y-6 pt-6">
              {/* Hotlines */}
              <div className="flex flex-col">
                <span
                  className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                >
                  {t('hotline_label')}
                </span>
                <div className="mt-1 flex flex-col">
                  <a
                    href="tel:+84965355355"
                    className={`inline-flex min-h-[40px] items-center text-base font-semibold tracking-wide text-[#0D2D40] transition-colors duration-300 hover:text-[#356963] sm:text-lg ${inter.className}`}
                  >
                    +84 (965) 355-355
                  </a>
                  <a
                    href="tel:+84901234567"
                    className={`inline-flex min-h-[40px] items-center text-sm text-[#0D2D40]/80 transition-colors duration-300 hover:text-[#356963] ${inter.className}`}
                  >
                    +84 (0) 90 123 4567
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col">
                <span
                  className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                >
                  {t('email_card_label')}
                </span>
                <a
                  href="mailto:contact@alize-residence.com"
                  className={`mt-1 inline-flex min-h-[40px] items-center text-sm font-medium text-[#0D2D40] underline decoration-[#356963]/60 underline-offset-4 transition-colors duration-300 hover:text-[#356963] sm:text-base ${inter.className}`}
                >
                  contact@alize-residence.com
                </a>
              </div>

              {/* Address */}
              <div className="flex flex-col">
                <span
                  className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                >
                  {t('address_label')}
                </span>
                <p
                  className={`mt-1 text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm ${inter.className}`}
                >
                  {t('address_value')}
                </p>
              </div>

              {/* Hours */}
              <div className="flex flex-col">
                <span
                  className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/75 uppercase ${inter.className}`}
                >
                  {t('hours_label')}
                </span>
                <p
                  className={`mt-1 text-xs leading-relaxed text-[#0D2D40]/85 sm:text-sm ${inter.className}`}
                >
                  {t('hours_value')}
                </p>
              </div>

              {/* VIP Chauffeur Service */}
              <div className="border border-[#B2D4CD]/60 bg-[#B2D4CD]/22 p-4">
                <span
                  className={`text-[9px] font-semibold tracking-[0.14em] text-[#356963] uppercase sm:text-[10px] ${lexendPeta.className}`}
                >
                  {t('vip_service_label')}
                </span>
                <p
                  className={`mt-1.5 text-xs leading-relaxed text-[#0D2D40]/80 ${inter.className}`}
                >
                  {t('vip_service_desc')}
                </p>
              </div>

              {/* Google Maps directions CTA */}
              <div className="pt-2">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#0D2D40]/22 bg-white/75 py-3.5 text-center text-[11px] font-bold tracking-[0.16em] text-[#0D2D40] uppercase transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#0D2D40] hover:bg-[#0D2D40] hover:text-[#F0EBE1] active:scale-[0.98] sm:text-xs ${inter.className}`}
                  style={{ clipPath: dropdownClip }}
                >
                  <svg
                    className="h-4 w-4 text-[#356963] transition-colors duration-300 group-hover:text-[#B2D4CD]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {t('directions_button')}
                </a>
              </div>

              {/* Privacy-First Architectural Map Preview -> Click to Load Interactive Google Map */}
              <div
                className="relative mt-4 h-48 w-full overflow-hidden border border-[#0D2D40]/14 bg-[#E9E3D5] sm:h-56"
                style={{ clipPath: dropdownClip }}
              >
                {isInteractiveMapLoaded ? (
                  <iframe
                    title="Alizé Residence Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15337.568453412356!2d108.243555!3d16.061732!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3142177f1f9f22ad%3A0x6a053c51322cb2bb!2zQsOjaSBiaeG7g24gTeG7uSBLaMOq!5e0!3m2!1svi!2svn!4v1700000000000!5m2!1svi!2svn"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="relative z-10 bg-[#E9E3D5]"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsInteractiveMapLoaded(true);
                    }}
                    className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden bg-[radial-gradient(circle_at_68%_45%,rgba(178,212,205,0.48)_0%,rgba(233,227,213,0.96)_68%)] p-4 text-center transition-colors hover:bg-[radial-gradient(circle_at_68%_45%,rgba(178,212,205,0.62)_0%,rgba(233,227,213,0.98)_72%)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#356963]"
                  >
                    {/* Minimal Architectural Shoreline & Boulevard Schematic */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 420 220"
                      fill="none"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                    >
                      <path
                        d="M 270 0 C 260 65 288 140 264 220 L 420 220 L 420 0 Z"
                        fill="#B2D4CD"
                        fillOpacity="0.4"
                      />
                      <path
                        d="M 254 0 C 244 65 272 140 248 220"
                        stroke="#356963"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                      />
                      <line
                        x1="0"
                        y1="68"
                        x2="252"
                        y2="68"
                        stroke="#0D2D40"
                        strokeOpacity="0.14"
                        strokeWidth="1"
                      />
                      <line
                        x1="0"
                        y1="142"
                        x2="256"
                        y2="142"
                        stroke="#0D2D40"
                        strokeOpacity="0.14"
                        strokeWidth="1"
                      />
                      <line
                        x1="120"
                        y1="0"
                        x2="120"
                        y2="220"
                        stroke="#0D2D40"
                        strokeOpacity="0.12"
                        strokeWidth="1"
                      />
                    </svg>

                    <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#356963]/45 bg-[#F8F5EE] text-[#356963] shadow-sm transition-transform duration-300 group-hover:scale-105">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </span>
                    <span
                      className={`relative z-10 text-[11px] font-bold tracking-[0.16em] text-[#0D2D40] uppercase ${inter.className}`}
                    >
                      Alizé Residence · Mỹ Khê, Đà Nẵng
                    </span>
                    <span
                      className={`relative z-10 text-[11px] text-[#0D2D40]/75 ${inter.className}`}
                    >
                      16°03&apos;42&quot;N · 108°14&apos;37&quot;E
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
