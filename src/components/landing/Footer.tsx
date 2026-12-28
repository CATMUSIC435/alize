'use client';

import { motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useNavigation } from '@/components/providers/NavigationProvider';
import { AlizeSkyVoidMark } from '@/components/ui/AlizeBrandMotifs';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { LOCAL_BUSINESS_CONFIG } from '@/utils/Seo';
import { ALIZE_EASE, RevealHeading, RevealLabel } from './RevealText';

function isLenisScrollable(
  value: unknown,
): value is { scrollTo: (target: number, opts?: { duration?: number }) => void } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'scrollTo' in value &&
    typeof value.scrollTo === 'function'
  );
}

function handleScrollTop() {
  if ('__lenis' in window && isLenisScrollable(window.__lenis)) {
    window.__lenis.scrollTo(0, { duration: 1.2 });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function Footer() {
  const t = useTranslations('Index');
  const locale = useLocale();
  const navigation = useNavigation(locale);

  return (
    <footer
      id="contact"
      data-nav-theme="light"
      className="relative z-10 flex min-h-[76vh] w-full scroll-mt-24 flex-col items-center justify-between overflow-hidden bg-[#0D2D40] px-6 py-12 text-[#F0EBE1] md:px-12 md:py-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.95, ease: ALIZE_EASE }}
        className="relative z-10 flex h-full w-full flex-grow flex-col items-center justify-between"
      >
        {/* Center Content */}
        <div className="mt-[6vh] flex w-full flex-col items-center justify-center">
          {/* Official Alizé Sky-Void Architectural Emblem (Mist Breeze on Deep Blue) */}
          <div className="mb-9">
            <AlizeSkyVoidMark tone="mistBreeze" size={52} />
          </div>

          {/* Large Phone Number (Clickable tel: link for Local SEO & mobile conversion) */}
          <a
            href={`tel:${navigation.contact.phone}`}
            aria-label={`Call ${LOCAL_BUSINESS_CONFIG.name} Hotline ${navigation.contact.displayPhone}`}
            className="text-[#F0EBE1] transition-colors duration-300 hover:text-[#B2D4CD]"
          >
            <RevealHeading
              as="h2"
              text={navigation.contact.displayPhone}
              className={`text-[9.2vw] leading-none font-normal tracking-[0.03em] sm:text-[8.5vw] md:text-[8vw] lg:text-[7vw] ${playfair.className}`}
            />
          </a>

          {/* Sales Office Info with External Google Maps Citation */}
          <div
            className={`mt-14 flex flex-col items-center text-center text-[10px] font-medium tracking-[0.14em] uppercase md:mt-20 md:text-[11px] ${inter.className}`}
          >
            <RevealLabel
              text={t('sales_office')}
              className={`mb-3 text-[9px] tracking-[0.16em] text-[#B2D4CD] md:text-[10px] ${lexendPeta.className}`}
            />
            <motion.a
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, delay: 0.16, ease: ALIZE_EASE }}
              href={navigation.contact.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-col items-center transition-opacity hover:opacity-75"
              aria-label="View sales office location on Google Maps"
            >
              <p>{t('address_line_1')}</p>
              <p className="inline-flex items-center gap-1">
                <span>{t('address_line_2')}</span>
                <span className="text-[8px] opacity-60 md:text-[9px]">↗</span>
              </p>
            </motion.a>
          </div>

          {/* Footer Navigation Links synchronized with WordPress Menu settings */}
          <motion.nav
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.04, delayChildren: 0.22 },
              },
            }}
            aria-label="Footer navigation"
            className={`group/footernav mt-12 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[9px] font-bold tracking-[0.2em] uppercase md:mt-16 md:gap-x-8 md:text-[10px] ${inter.className}`}
          >
            {navigation.footerItems.map((item) => (
              <motion.span
                key={item.id}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.62, ease: ALIZE_EASE },
                  },
                }}
              >
                {item.isExternal ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-opacity duration-300 [@media(hover:hover)]:group-hover/footernav:opacity-35 [@media(hover:hover)]:hover:!opacity-100"
                  >
                    {item.title}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="transition-opacity duration-300 [@media(hover:hover)]:group-hover/footernav:opacity-35 [@media(hover:hover)]:hover:!opacity-100"
                  >
                    {item.title}
                  </Link>
                )}
              </motion.span>
            ))}
          </motion.nav>
        </div>

        {/* Bottom Info Row (inset left on desktop so ScrollIndicator never overlaps copyright text) */}
        <div
          className={`mt-20 flex w-full flex-col items-start justify-between pl-0 text-[9px] font-semibold tracking-widest uppercase md:mt-28 md:flex-row md:items-end md:pl-20 md:text-[10px] ${inter.className}`}
        >
          {/* Left Side */}
          <div className="flex flex-col space-y-6 md:space-y-10">
            <div className="flex flex-col space-y-1">
              <p>{t('era_residence')}</p>
              <p className="text-[#F0EBE1]/70">{t('all_rights_reserved')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[8.5px] md:text-[9.5px]">
              <Link
                href="/privacy"
                prefetch={false}
                className="cursor-pointer opacity-75 transition-colors hover:text-[#B2D4CD] hover:opacity-100"
              >
                {t('privacy_policy')}
              </Link>
              <span className="opacity-35">•</span>
              <Link
                href="/terms"
                prefetch={false}
                className="cursor-pointer opacity-75 transition-colors hover:text-[#B2D4CD] hover:opacity-100"
              >
                {t('terms_of_use')}
              </Link>
              <span className="opacity-35">•</span>
              <Link
                href="/regulations"
                prefetch={false}
                className="cursor-pointer opacity-75 transition-colors hover:text-[#B2D4CD] hover:opacity-100"
              >
                {t('operating_regulations')}
              </Link>
            </div>
          </div>

          {/* Right Side */}
          <div className="mt-14 flex w-full flex-col items-start space-y-10 md:mt-0 md:w-auto md:items-end">
            <button
              type="button"
              onClick={handleScrollTop}
              aria-label="Back to top"
              className="group mb-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#B2D4CD]/40 text-[#B2D4CD] transition-all duration-500 hover:-translate-y-1 hover:border-[#B2D4CD] hover:bg-[#B2D4CD] hover:text-[#0D2D40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2D4CD]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              >
                <path
                  d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="flex w-full flex-row justify-between md:flex-col md:items-end md:space-y-1">
              <p className="opacity-80">{t('made_by')}</p>
              <p className="cursor-pointer transition-opacity hover:opacity-80">
                {t('DXMDVIETNAM')}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
