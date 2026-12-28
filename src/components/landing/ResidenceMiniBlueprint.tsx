'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { ALIZE_EASE } from './RevealText';

/**
 * Architectural blueprint mini-floorplan schematic tailored to each Alizé typology.
 * @param props Slide index (0=3BR Oceanfront, 1=Duplex Penthouse, 2=Sky Villa) and localized caption.
 * @returns Vector blueprint schematic card linking to detailed 2D/3D floorplans.
 */
export function ResidenceMiniBlueprint(props: {
  variantIndex: number;
  label: string;
  viewLabel: string;
}) {
  const idx = props.variantIndex % 3;

  return (
    <Link
      href="/floorplans"
      className="group block border border-[#0D2D40]/18 bg-[#F8F5EE]/75 p-3 transition-all duration-400 hover:border-[#0D2D40]/45 hover:bg-[#F8F5EE]"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={`text-[8px] font-semibold tracking-[0.14em] text-[#0D2D40]/70 uppercase ${lexendPeta.className}`}
        >
          {props.label}
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#356963] transition-transform duration-300 group-hover:scale-125" />
      </div>

      {/* Crisp Blueprint SVG per Typology */}
      <svg
        viewBox="0 0 180 92"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-auto w-full text-[#0D2D40]"
      >
        {/* Oceanfront Balcony Band (Top) */}
        <rect
          x="8"
          y="8"
          width="164"
          height="16"
          fill="#B2D4CD"
          fillOpacity="0.45"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="3 2"
        />
        <text
          x="90"
          y="18.5"
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="600"
          fill="#0D2D40"
          letterSpacing="0.16em"
        >
          {idx === 2 ? 'PRIVATE SKY POOL · 360°' : 'MY KHE OCEANFRONT LOGGIA'}
        </text>

        {idx === 0 && (
          <>
            {/* 3BR Corner Panoramic Layout */}
            <rect
              x="8"
              y="24"
              width="74"
              height="60"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="#F0EBE1"
              fillOpacity="0.5"
            />
            <rect x="82" y="24" width="46" height="32" stroke="currentColor" strokeWidth="1" />
            <rect x="128" y="24" width="44" height="32" stroke="currentColor" strokeWidth="1" />
            <rect x="82" y="56" width="90" height="28" stroke="currentColor" strokeWidth="1" />
            <text x="45" y="56" textAnchor="middle" fontSize="6.5" fill="#0D2D40" opacity="0.8">
              LIVING · DINING
            </text>
            <text x="105" y="42" textAnchor="middle" fontSize="6" fill="#0D2D40" opacity="0.72">
              BR 01
            </text>
            <text x="150" y="42" textAnchor="middle" fontSize="6" fill="#0D2D40" opacity="0.72">
              BR 02
            </text>
            <text x="127" y="72" textAnchor="middle" fontSize="6" fill="#0D2D40" opacity="0.8">
              MASTER OCEAN SUITE
            </text>
          </>
        )}

        {idx === 1 && (
          <>
            {/* Duplex Penthouse Double-Height Layout */}
            <rect
              x="8"
              y="24"
              width="82"
              height="60"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="#F0EBE1"
              fillOpacity="0.5"
            />
            <line
              x1="8"
              y1="24"
              x2="90"
              y2="84"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="0.8"
            />
            <line
              x1="90"
              y1="24"
              x2="8"
              y2="84"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="0.8"
            />
            <rect x="90" y="24" width="82" height="30" stroke="currentColor" strokeWidth="1" />
            <rect x="90" y="54" width="82" height="30" stroke="currentColor" strokeWidth="1" />
            <text x="49" y="56" textAnchor="middle" fontSize="6.2" fill="#0D2D40" fontWeight="600">
              6.8M VOID ATRIUM
            </text>
            <text x="131" y="41" textAnchor="middle" fontSize="6" fill="#0D2D40" opacity="0.78">
              UPPER SKY SUITE
            </text>
            <text x="131" y="71" textAnchor="middle" fontSize="6" fill="#0D2D40" opacity="0.78">
              SOLARIUM · LOUNGE
            </text>
          </>
        )}

        {idx === 2 && (
          <>
            {/* Sky Villa 360° Full Floor Layout */}
            <rect
              x="8"
              y="24"
              width="52"
              height="60"
              stroke="currentColor"
              strokeWidth="1.1"
              fill="#F0EBE1"
              fillOpacity="0.5"
            />
            <rect x="60" y="24" width="60" height="60" stroke="currentColor" strokeWidth="1.1" />
            <rect x="120" y="24" width="52" height="30" stroke="currentColor" strokeWidth="1" />
            <rect x="120" y="54" width="52" height="30" stroke="currentColor" strokeWidth="1" />
            <text x="34" y="56" textAnchor="middle" fontSize="6" fill="#0D2D40" opacity="0.8">
              MASTER WING
            </text>
            <text x="90" y="56" textAnchor="middle" fontSize="6.2" fill="#0D2D40" fontWeight="600">
              GRAND SALON
            </text>
            <text x="146" y="41" textAnchor="middle" fontSize="5.8" fill="#0D2D40" opacity="0.75">
              PRIVATE LIFT
            </text>
            <text x="146" y="71" textAnchor="middle" fontSize="5.8" fill="#0D2D40" opacity="0.75">
              3 GUEST SUITES
            </text>
          </>
        )}
      </svg>

      <p
        className={`mt-2 truncate text-[10px] font-medium tracking-[0.04em] text-[#356963] ${inter.className}`}
      >
        {props.viewLabel}
      </p>
    </Link>
  );
}

/**
 * Quick-open Ownership & Investment Policy modal for high-net-worth residence buyers.
 * @param props Open state, close callback, active residence title, and localized policy copy.
 * @returns Animated modal overlay displaying revenue sharing, payment schedule, and handover terms.
 */
export function InvestmentPolicyModal(props: {
  open: boolean;
  onClose: () => void;
  residenceTitle: string;
  residenceArea: string;
  title: string;
  subtitle: string;
  tenureTitle: string;
  tenureVal: string;
  revenueTitle: string;
  revenueVal: string;
  paymentTitle: string;
  paymentVal: string;
  handoverTitle: string;
  handoverVal: string;
  closeLabel: string;
  ctaContact: string;
  ctaFloorplans: string;
}) {
  return (
    <AnimatePresence>
      {props.open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={props.onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D2D40]/72 p-4 backdrop-blur-md"
        >
          <motion.dialog
            open
            aria-modal="true"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.4, ease: ALIZE_EASE }}
            onClick={(e) => {
              e.stopPropagation();
            }}
            aria-label={props.title}
            className="relative m-0 w-full max-w-xl border border-[#B2D4CD]/35 bg-[#F0EBE1] p-6 text-left text-[#0D2D40] shadow-2xl sm:p-8 md:p-10"
          >
            <button
              type="button"
              onClick={props.onClose}
              aria-label={props.closeLabel}
              className="absolute top-4 right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#0D2D40]/20 text-[#0D2D40] transition-colors hover:bg-[#0D2D40] hover:text-[#F0EBE1]"
            >
              ✕
            </button>

            <span
              className={`inline-block text-[9px] font-semibold tracking-[0.18em] text-[#356963] uppercase ${lexendPeta.className}`}
            >
              {props.residenceTitle} · {props.residenceArea}
            </span>

            <h3
              className={`mt-2.5 text-2xl font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl ${playfair.className}`}
            >
              {props.title}
            </h3>
            <p
              className={`mt-2 text-xs leading-relaxed text-[#0D2D40]/75 sm:text-sm ${inter.className}`}
            >
              {props.subtitle}
            </p>

            <div className="mt-6 space-y-4 border-y border-[#0D2D40]/15 py-5">
              <div>
                <p
                  className={`text-[9px] font-semibold tracking-[0.14em] text-[#356963] uppercase ${lexendPeta.className}`}
                >
                  {props.tenureTitle}
                </p>
                <p
                  className={`mt-1 text-sm font-medium text-[#0D2D40] sm:text-base ${inter.className}`}
                >
                  {props.tenureVal}
                </p>
              </div>
              <div>
                <p
                  className={`text-[9px] font-semibold tracking-[0.14em] text-[#356963] uppercase ${lexendPeta.className}`}
                >
                  {props.revenueTitle}
                </p>
                <p
                  className={`mt-1 text-sm font-medium text-[#0D2D40] sm:text-base ${inter.className}`}
                >
                  {props.revenueVal}
                </p>
              </div>
              <div>
                <p
                  className={`text-[9px] font-semibold tracking-[0.14em] text-[#356963] uppercase ${lexendPeta.className}`}
                >
                  {props.paymentTitle}
                </p>
                <p
                  className={`mt-1 text-sm font-medium text-[#0D2D40] sm:text-base ${inter.className}`}
                >
                  {props.paymentVal}
                </p>
              </div>
              <div>
                <p
                  className={`text-[9px] font-semibold tracking-[0.14em] text-[#356963] uppercase ${lexendPeta.className}`}
                >
                  {props.handoverTitle}
                </p>
                <p
                  className={`mt-1 text-sm font-medium text-[#0D2D40] sm:text-base ${inter.className}`}
                >
                  {props.handoverVal}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/contact"
                onClick={props.onClose}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0D2D40] px-6 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#F0EBE1] uppercase transition-colors hover:bg-[#356963] ${inter.className}`}
              >
                {props.ctaContact}
              </Link>
              <Link
                href="/floorplans"
                onClick={props.onClose}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#0D2D40]/35 px-5 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#0D2D40] uppercase transition-colors hover:border-[#0D2D40] hover:bg-[#0D2D40]/8 ${inter.className}`}
              >
                {props.ctaFloorplans}
              </Link>
            </div>
          </motion.dialog>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
