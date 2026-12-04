'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useHomeContent } from '@/components/providers/HomeProvider';
import { BougainvilleaAccent } from '@/components/ui/BougainvilleaAccent';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { ALIZE_EASE, RevealHeading, RevealLabel, RevealLine, RevealParagraph } from './RevealText';

export function NinthSection() {
  const tRaw = useTranslations('Index');
  const { text } = useHomeContent();
  const t = (key: Parameters<typeof tRaw>[0]) => text(key, tRaw(key));
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = [
    {
      label: t('developer'),
      value: t('developer_val'),
      detail: t('developer_detail'),
    },
    {
      label: t('sales_marketing'),
      value: t('sales_marketing_val'),
      detail: t('sales_marketing_detail'),
    },
    {
      label: t('architect_design'),
      value: t('architect_design_val'),
      detail: t('architect_design_detail'),
    },
    {
      label: t('license_obtained'),
      value: t('license_obtained_val'),
      detail: t('license_obtained_detail'),
      ctaHref: '/legal',
      ctaLabel: t('view_legal_dossier'),
    },
  ];

  return (
    <section
      data-nav-theme="dark"
      className="bg-textured-sand relative flex w-full flex-col items-center justify-start overflow-x-clip py-20 text-[#0D2D40] md:py-32"
    >
      {/* Top indicator with subtle vertical line */}
      <div className="top-20 z-20 flex flex-col items-center justify-center md:top-28">
        <RevealLabel
          text={t('developer_partners')}
          className={`text-[9.5px] font-semibold tracking-[0.16em] text-[#356963] uppercase md:text-[11px] ${lexendPeta.className}`}
        />
        <RevealLine
          direction="vertical"
          className="my-6 h-12 w-[1px] bg-[#0D2D40]/25 md:my-8 md:h-20"
        />
      </div>

      {/* Main Developer Narrative */}
      <div className="relative z-10 flex max-w-[860px] flex-col items-center px-6 text-center">
        <RevealHeading
          as="h2"
          text={t('at_group_title')}
          className={`text-2xl font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl md:text-4xl lg:text-[46px] lg:leading-[1.2] ${playfair.className}`}
        />

        <div
          className={`mt-6 space-y-4 text-sm leading-[1.85] font-light text-[#0D2D40]/82 sm:text-base sm:leading-[1.9] md:mt-8 md:text-[16px] md:leading-[1.9] ${inter.className}`}
        >
          <RevealParagraph text={t('at_group_desc_1')} />
          <RevealParagraph text={t('at_group_desc_2')} delay={0.24} />
        </div>
      </div>

      {/* Interactive Pillars & Key Project Information */}
      <div className="relative z-10 mt-16 flex w-full max-w-[1000px] flex-col items-center px-6 md:mt-24">
        <div className="group/pillars w-full divide-y divide-[#0D2D40]/14 border-y border-[#0D2D40]/14">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.72, delay: idx * 0.08, ease: ALIZE_EASE }}
                className="group w-full cursor-pointer py-6 transition-all duration-300 group-hover/pillars:opacity-40 hover:!opacity-100 md:py-8"
                onClick={() => {
                  setOpenIndex(isOpen ? null : idx);
                }}
              >
                <div className="flex w-full items-center justify-between select-none">
                  <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
                    <span
                      className={`text-[9px] font-medium tracking-[0.12em] text-[#356963] uppercase md:text-[10px] ${lexendPeta.className}`}
                    >
                      {item.label}
                    </span>
                    <h3
                      className={`text-2xl font-normal tracking-[0.02em] text-[#0D2D40] transition-colors duration-300 group-hover:text-[#356963] sm:text-3xl md:text-4xl lg:text-[42px] ${playfair.className}`}
                    >
                      {item.value}
                    </h3>
                  </div>

                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-active:scale-92 ${
                      isOpen
                        ? 'border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1]'
                        : 'border-[#0D2D40]/22 text-[#0D2D40] group-hover:border-[#0D2D40] group-hover:bg-[#0D2D40] group-hover:text-[#F0EBE1]'
                    }`}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className={`origin-center transform transition-transform duration-300 ease-out ${
                        isOpen ? 'rotate-45' : 'rotate-0'
                      }`}
                    >
                      <path
                        d="M7 1V13M1 7H13"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div
                  className={`grid transition-[grid-template-rows] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div
                      className={`pt-5 transition-opacity duration-300 ease-out ${
                        isOpen ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <p
                        className={`text-sm leading-relaxed text-[#2D3346] md:max-w-[75%] md:text-[15px] ${inter.className}`}
                      >
                        {item.detail}
                      </p>
                      {item.ctaHref && item.ctaLabel && (
                        <Link
                          href={item.ctaHref}
                          prefetch={false}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className={`mt-4 inline-flex items-center gap-2 border-b border-[#0D2D40]/40 pb-1 text-[10px] font-semibold tracking-[0.14em] text-[#0D2D40] uppercase transition-colors hover:border-[#356963] hover:text-[#356963] ${lexendPeta.className}`}
                        >
                          <span>{item.ctaLabel}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Right-side surging ocean wave accent tucked cleanly clear of editorial text */}
      <div className="pointer-events-none absolute top-[18%] right-[-4%] z-0 hidden w-[34vw] max-w-[420px] -scale-x-100 md:block">
        <BougainvilleaAccent
          variant="01"
          swayDuration="8.4s"
          swayDelay="-3s"
          className="h-full w-full"
          imgClassName="opacity-85"
        />
      </div>
    </section>
  );
}
