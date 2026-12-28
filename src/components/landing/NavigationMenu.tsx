'use client';

import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import { useNavigation } from '@/components/providers/NavigationProvider';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { useUIStore } from '@/store/useUIStore';
import { inter, playfair } from '@/utils/Fonts';
import { MenuOverlay } from './MenuOverlay';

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

function HamburgerButton(props: { isDark?: boolean; isMenuOpen: boolean; onToggle: () => void }) {
  const barColorClass = props.isDark ? 'bg-[#0D2D40]' : 'bg-white';

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      aria-label={props.isMenuOpen ? 'Close Menu' : 'Open Menu'}
      aria-expanded={props.isMenuOpen}
      aria-controls="alize-menu-overlay"
      onClick={props.onToggle}
      className={`group flex h-10 w-10 cursor-pointer flex-col items-end justify-center gap-[5px] rounded-lg px-2 transition-colors duration-300 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] md:h-11 md:w-11 md:pr-1.5 md:pl-0 ${
        props.isDark ? 'text-[#0D2D40]' : 'text-white'
      }`}
    >
      <div
        className={`h-[2px] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${barColorClass} ${
          props.isMenuOpen
            ? 'w-6 translate-y-[3.5px] rotate-45 md:w-7'
            : 'w-6 group-hover:w-4 md:w-7 md:group-hover:w-5'
        }`}
      />
      <div
        className={`h-[2px] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${barColorClass} ${
          props.isMenuOpen
            ? 'w-6 -translate-y-[3.5px] -rotate-45 md:w-7'
            : 'w-4 group-hover:w-6 md:w-5 md:group-hover:w-7'
        }`}
      />
    </motion.button>
  );
}

export function NavigationMenu(props: { isDark?: boolean; isCompact?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const navigation = useNavigation(locale);
  const isMenuOpen = useUIStore((state) => state.isMenuOpen);
  const setIsMenuOpen = useUIStore((state) => state.setIsMenuOpen);
  const [isLangOpen, setIsLangOpen] = useState(false);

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
        <div
          className={`flex items-center transition-all duration-500 ${
            props.isCompact
              ? 'flex-row-reverse gap-2 sm:gap-3.5 md:gap-5'
              : 'flex-row-reverse gap-2.5 sm:gap-3.5 md:flex-row md:gap-7'
          }`}
        >
          {/* Menu and Language Switcher */}
          <div
            className={`flex items-center transition-all duration-500 ${
              props.isCompact
                ? 'flex-row-reverse gap-1.5 sm:gap-3'
                : 'flex-row-reverse gap-1.5 md:mt-1 md:flex-col md:items-end md:gap-3'
            }`}
          >
            {/* Custom Animated Hamburger Menu */}
            <HamburgerButton
              isDark={props.isDark}
              isMenuOpen={isMenuOpen}
              onToggle={() => {
                setIsMenuOpen(!isMenuOpen);
              }}
            />

            {/* Custom Interactive Language Selector */}
            <motion.div
              className={`group flex cursor-pointer items-center justify-center overflow-hidden rounded-full border backdrop-blur-md transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 ${
                props.isCompact
                  ? 'mt-0 h-9 min-w-9 gap-0 px-2.5 md:h-auto md:min-h-0 md:min-w-0 md:gap-2 md:px-2.5 md:py-1.5'
                  : 'mt-0 h-9 min-w-9 gap-0 px-2.5 md:mt-2 md:h-auto md:min-h-0 md:min-w-0 md:gap-3 md:px-3 md:py-1.5'
              } ${
                props.isDark
                  ? 'border-[#0D2D40]/22 bg-[#0D2D40]/6 text-[#0D2D40] hover:border-[#0D2D40]/45 hover:bg-[#0D2D40]/12'
                  : 'border-white/30 bg-[#0D2D40]/28 text-white hover:border-[#B2D4CD]/75 hover:bg-[#0D2D40]/45'
              }`}
              initial="collapsed"
              animate={isLangOpen ? 'expanded' : 'collapsed'}
              onHoverStart={() => {
                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                  setIsLangOpen(true);
                }
              }}
              onHoverEnd={() => {
                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                  setIsLangOpen(false);
                }
              }}
              onClick={() => {
                setIsLangOpen(!isLangOpen);
              }}
            >
              {/* Custom Globe SVG Icon */}
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-180 md:h-3 md:w-3"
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
                  expanded: { width: 'auto', opacity: 1, paddingLeft: 10, marginLeft: 4 },
                }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className={`flex items-center gap-2.5 overflow-hidden border-l whitespace-nowrap md:gap-3 ${props.isDark ? 'border-[#0D2D40]/20' : 'border-white/25'}`}
              >
                {languages
                  .filter((l) => l !== locale)
                  .map((l) => (
                    <Link
                      key={l}
                      href={pathname}
                      locale={l}
                      prefetch={false}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsLangOpen(false);
                      }}
                      className="py-1 text-[9px] font-bold tracking-[0.2em] uppercase opacity-70 transition-opacity duration-300 hover:opacity-100 md:py-0 md:text-[10px]"
                    >
                      {l}
                    </Link>
                  ))}
              </motion.div>
            </motion.div>
          </div>

          {/* Editable Header CTA Links (hidden on mobile when scrolled into compact bar) */}
          <div
            className={`text-right transition-all duration-500 ${
              props.isCompact
                ? 'hidden flex-row items-center gap-3 md:flex md:gap-4'
                : 'flex flex-col items-end gap-1 md:gap-3'
            }`}
          >
            <Link
              href={primaryHref}
              prefetch={false}
              className={`group relative whitespace-nowrap uppercase transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] ${
                props.isCompact
                  ? `rounded-full border px-2.5 py-1.5 text-[9.5px] font-semibold tracking-[0.1em] sm:px-4 sm:text-[11px] sm:tracking-[0.12em] ${
                      props.isDark
                        ? 'border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1] hover:border-[#356963] hover:bg-[#356963]'
                        : 'border-white/35 bg-[#F0EBE1]/92 text-[#0D2D40] hover:bg-white'
                    } ${inter.className}`
                  : `border-b pb-1 text-[11px] leading-[1.15] sm:text-sm md:pb-1.5 md:text-[26px] md:leading-[1.08] ${
                      props.isDark
                        ? 'border-[#0D2D40]/35 text-[#0D2D40] hover:border-[#0D2D40] hover:opacity-80'
                        : 'border-white/45 text-white hover:border-[#B2D4CD] hover:text-[#B2D4CD]'
                    } ${playfair.className}`
              }`}
            >
              {props.isCompact ? (
                <span>{navigation.headerCta.primaryLabel}</span>
              ) : (
                <span className="flex flex-col items-end">
                  <span>{primaryCta.first}</span>
                  {primaryCta.rest && <span>{primaryCta.rest}</span>}
                </span>
              )}
            </Link>
            <div
              className={
                props.isCompact
                  ? 'hidden items-center sm:flex'
                  : 'flex flex-col items-end gap-1 md:mt-0.5'
              }
            >
              <Link
                href={secondaryHref}
                prefetch={false}
                className={`inline-flex items-center text-[8px] leading-none font-bold tracking-[0.22em] whitespace-nowrap uppercase transition-opacity hover:opacity-75 md:text-[9.5px] ${inter.className}`}
              >
                {navigation.headerCta.secondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
