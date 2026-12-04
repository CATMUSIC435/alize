'use client';

import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import { useNavigation } from '@/components/providers/NavigationProvider';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { useUIStore } from '@/store/useUIStore';
import { inter, playfair } from '@/utils/Fonts';
import { MenuOverlay } from './MenuOverlay';
import { RollingNavText } from './RevealText';

const languages = ['vi', 'en', 'zh'];

function splitPrimaryCtaLabel(label: string): { first: string; rest: string } {
  const trimmed = label.trim();
  const spaceIndex = trimmed.indexOf(' ');
  if (spaceIndex === -1) {
    return { first: trimmed, rest: '' };
  }
  return {
    first: trimmed.slice(0, spaceIndex),
    rest: trimmed.slice(spaceIndex + 1).trim(),
  };
}

export function NavigationMenu(props: { isDark?: boolean; isCompact?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const navigation = useNavigation(locale);
  const isMenuOpen = useUIStore((state) => state.isMenuOpen);
  const setIsMenuOpen = useUIStore((state) => state.setIsMenuOpen);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isPrimaryHovered, setIsPrimaryHovered] = useState(false);
  const [isSecondaryHovered, setIsSecondaryHovered] = useState(false);

  const primaryCta = splitPrimaryCtaLabel(navigation.headerCta.primaryLabel);
  const { primaryHref } = navigation.headerCta;
  const { secondaryHref } = navigation.headerCta;

  return (
    <>
      <MenuOverlay />
      <div
        className={`pointer-events-auto relative z-50 flex flex-col items-end text-right transition-all duration-500 ${
          props.isCompact ? 'mt-0' : 'mt-0 md:mt-2'
        }`}
      >
        <div className="flex items-center gap-5 md:gap-7">
          {/* Menu and Language Switcher */}
          <div
            className={`flex items-center gap-3 transition-all duration-500 ${
              props.isCompact ? 'flex-row-reverse' : 'mt-1 flex-col items-end'
            }`}
          >
            {/* Custom Animated Hamburger Menu */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              aria-label={isMenuOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={isMenuOpen}
              aria-controls="alize-menu-overlay"
              onClick={() => {
                setIsMenuOpen(!isMenuOpen);
              }}
              className="group flex h-8 w-8 cursor-pointer flex-col items-end justify-center gap-[5px] transition-opacity duration-300 hover:opacity-75 focus:outline-none"
            >
              <div
                className={`h-[2px] bg-current transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isMenuOpen ? 'w-7 translate-y-[3.5px] rotate-45' : 'w-8 group-hover:w-6'
                }`}
              />
              <div
                className={`h-[2px] bg-current transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isMenuOpen ? 'w-7 -translate-y-[3.5px] -rotate-45' : 'w-6 group-hover:w-8'
                }`}
              />
            </motion.button>

            {/* Custom Interactive Language Selector */}
            <motion.div
              className={`group flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border p-2 backdrop-blur-md transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 md:gap-3 md:px-3 md:py-1.5 ${
                props.isCompact ? 'mt-0' : 'mt-1 md:mt-2'
              } ${
                props.isDark
                  ? 'border-[#0D2D40]/22 bg-[#0D2D40]/6 text-[#0D2D40] hover:border-[#0D2D40]/45 hover:bg-[#0D2D40]/12'
                  : 'border-white/30 bg-[#0D2D40]/28 text-white hover:border-[#B2D4CD]/75 hover:bg-[#0D2D40]/45'
              }`}
              initial="collapsed"
              animate={isLangOpen ? 'expanded' : 'collapsed'}
              whileHover="expanded"
              onHoverStart={() => {
                setIsLangOpen(true);
              }}
              onHoverEnd={() => {
                setIsLangOpen(false);
              }}
              onClick={() => {
                setIsLangOpen(!isLangOpen);
              }}
            >
              {/* Custom Globe SVG Icon */}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-180"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                <path d="M2 12h20"></path>
              </svg>

              {/* Current Active Language */}
              <span className="hidden text-[9px] font-bold tracking-[0.2em] uppercase md:inline-block md:text-[10px]">
                {locale}
              </span>

              {/* Expanding Language List */}
              <motion.div
                variants={{
                  collapsed: { width: 0, opacity: 0, paddingLeft: 0, marginLeft: 0 },
                  expanded: { width: 'auto', opacity: 1, paddingLeft: 12, marginLeft: 4 },
                }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className={`flex items-center gap-3 overflow-hidden border-l whitespace-nowrap ${props.isDark ? 'border-[#0D2D40]/20' : 'border-white/25'}`}
              >
                {languages
                  .filter((l) => l !== locale)
                  .map((l) => (
                    <Link
                      key={l}
                      href={pathname}
                      locale={l}
                      prefetch={false}
                      className="text-[9px] font-bold tracking-[0.2em] uppercase opacity-60 transition-opacity duration-300 hover:opacity-100 md:text-[10px]"
                    >
                      {l}
                    </Link>
                  ))}
              </motion.div>
            </motion.div>
          </div>

          {/* Editable Header CTA Links (Era Residence underline + rolling split-flap hover) */}
          <div
            className={`flex items-end text-right transition-all duration-500 ${
              props.isCompact ? 'flex-row items-center gap-4 md:gap-6' : 'flex-col gap-2 md:gap-3'
            }`}
          >
            <Link
              href={primaryHref}
              prefetch={false}
              aria-label={navigation.headerCta.primaryLabel}
              onMouseEnter={() => {
                setIsPrimaryHovered(true);
              }}
              onMouseLeave={() => {
                setIsPrimaryHovered(false);
              }}
              className={`border-b uppercase transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] ${
                props.isCompact
                  ? 'pb-0.5 text-xs leading-tight sm:text-sm md:text-[17px] md:leading-tight'
                  : 'pb-1.5 text-xs leading-tight sm:text-base md:text-[26px] md:leading-[1.08]'
              } ${
                props.isDark
                  ? 'border-[#0D2D40]/35 text-[#0D2D40] hover:border-[#0D2D40]'
                  : 'border-white/40 text-white hover:border-[#B2D4CD]'
              } ${playfair.className}`}
            >
              {props.isCompact ? (
                <span aria-hidden="true" className="inline-flex">
                  <RollingNavText
                    text={navigation.headerCta.primaryLabel}
                    isHovered={isPrimaryHovered}
                  />
                </span>
              ) : (
                <span aria-hidden="true" className="flex flex-col items-end">
                  <RollingNavText text={primaryCta.first} isHovered={isPrimaryHovered} />
                  {primaryCta.rest && (
                    <RollingNavText text={primaryCta.rest} isHovered={isPrimaryHovered} />
                  )}
                </span>
              )}
            </Link>
            <div className="mt-0.5 flex flex-col items-end gap-1">
              <Link
                href={secondaryHref}
                prefetch={false}
                aria-label={navigation.headerCta.secondaryLabel}
                onMouseEnter={() => {
                  setIsSecondaryHovered(true);
                }}
                onMouseLeave={() => {
                  setIsSecondaryHovered(false);
                }}
                className={`text-[8px] font-bold tracking-[0.22em] uppercase transition-opacity hover:opacity-80 md:text-[9.5px] ${inter.className}`}
              >
                <span aria-hidden="true" className="inline-flex">
                  <RollingNavText
                    text={navigation.headerCta.secondaryLabel}
                    isHovered={isSecondaryHovered}
                  />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
