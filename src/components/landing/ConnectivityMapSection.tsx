'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { ALIZE_EASE } from './RevealText';

export type ConnectivityMilestone = {
  id: string;
  label: string;
  time: string;
  description: string;
  /** SVG coordinate (viewBox 0 0 640 540) */
  x: number;
  y: number;
  /** Curve control point from Alizé origin (418, 224) */
  cx: number;
  cy: number;
};

const ALIZE_ORIGIN = { x: 418, y: 224 };

/**
 * Interactive Da Nang – Hoi An coastal connectivity map synchronized with a milestone list.
 * Hovering or selecting any destination highlights its glowing coastal route from Alizé Residence.
 * @param props Localized map labels and ordered connectivity milestones.
 * @returns 12-column interactive editorial map & landmark directory.
 */
export function ConnectivityMapSection(props: {
  badge: string;
  hint: string;
  originLabel: string;
  originSub: string;
  routeFromLabel: string;
  milestones: ConnectivityMilestone[];
}) {
  const [activeId, setActiveId] = useState<string>(props.milestones[0]?.id ?? '');
  const activeItem =
    props.milestones.find((item) => item.id === activeId) ?? props.milestones[0] ?? null;

  return (
    <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-10">
      {/* Left 7 Cols: Interactive Stylized Coastal Map (Da Nang – Son Tra – Hoi An – My Son) */}
      <div className="lg:sticky lg:top-24 lg:col-span-7">
        <div className="relative overflow-hidden border border-[#0D2D40]/15 bg-[#E6EFEA]/70 shadow-[0_24px_60px_rgba(13,45,64,0.08)]">
          {/* Map Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0D2D40]/12 bg-[#F8F5EE]/90 px-4 py-3 sm:px-6">
            <span
              className={`text-[9px] font-semibold tracking-[0.16em] text-[#0D2D40] uppercase sm:text-[10px] ${lexendPeta.className}`}
            >
              {props.badge}
            </span>
            <span
              className={`text-[10px] font-medium tracking-[0.1em] text-[#356963] ${inter.className}`}
            >
              16°03&apos;N · 108°14&apos;E
            </span>
          </div>

          {/* Interactive SVG Coastal Cartography */}
          <div className="relative aspect-[640/500] w-full bg-gradient-to-br from-[#D2E6E1] via-[#C3DFD9] to-[#A9CFC8]">
            <svg
              viewBox="0 0 640 540"
              className="h-full w-full select-none"
              aria-label={props.badge}
            >
              <defs>
                <linearGradient id="alize-land" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5F1E7" />
                  <stop offset="100%" stopColor="#EAE3D3" />
                </linearGradient>
                <linearGradient id="alize-route-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0D2D40" />
                  <stop offset="100%" stopColor="#356963" />
                </linearGradient>
                <pattern id="alize-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="#0D2D40"
                    strokeOpacity="0.05"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>

              {/* Subtle Nautical Grid */}
              <rect width="640" height="540" fill="url(#alize-grid)" />

              {/* Decorative Coastal Depth Contours in East Sea */}
              <path
                d="M 480 40 C 510 140 520 260 570 390 C 595 455 618 495 640 520"
                fill="none"
                stroke="#0D2D40"
                strokeOpacity="0.08"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <path
                d="M 520 20 C 555 120 568 230 618 360"
                fill="none"
                stroke="#0D2D40"
                strokeOpacity="0.06"
                strokeWidth="1"
                strokeDasharray="2 7"
              />

              {/* Mainland Central Vietnam Silhouette (Da Nang, Son Tra Peninsula, Marble Mtns, Hoi An, My Son) */}
              <path
                d="M 0 0 L 315 0 C 312 42 332 78 362 96 C 392 114 432 95 468 78 C 514 58 552 84 532 126 C 512 162 458 158 432 178 C 415 194 422 225 436 266 C 455 322 486 382 528 450 L 568 540 L 0 540 Z"
                fill="url(#alize-land)"
                stroke="#0D2D40"
                strokeOpacity="0.18"
                strokeWidth="1.2"
              />

              {/* Han River & Thu Bon River Waterways */}
              <path
                d="M 366 146 C 358 188 356 238 352 288 C 344 338 320 370 288 412"
                fill="none"
                stroke="#9EC8BF"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M 190 486 C 276 462 365 446 468 432 C 492 428 504 424 516 420"
                fill="none"
                stroke="#9EC8BF"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.65"
              />

              {/* Vo Nguyen Giap Coastal Boulevard Highlight */}
              <path
                d="M 426 176 C 416 206 422 252 444 316 C 464 372 486 410 502 436"
                fill="none"
                stroke="#356963"
                strokeWidth="2.2"
                strokeOpacity="0.4"
                strokeLinecap="round"
              />

              {/* Passive faint routes for all milestones */}
              {props.milestones.map((m) => (
                <path
                  key={`bg-route-${m.id}`}
                  d={`M ${ALIZE_ORIGIN.x} ${ALIZE_ORIGIN.y} Q ${m.cx} ${m.cy} ${m.x} ${m.y}`}
                  fill="none"
                  stroke="#0D2D40"
                  strokeOpacity="0.12"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
              ))}

              {/* Active Illuminated Route Curve from Alizé Residence */}
              {activeItem && (
                <motion.path
                  key={`active-route-${activeItem.id}`}
                  d={`M ${ALIZE_ORIGIN.x} ${ALIZE_ORIGIN.y} Q ${activeItem.cx} ${activeItem.cy} ${activeItem.x} ${activeItem.y}`}
                  fill="none"
                  stroke="url(#alize-route-grad)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, ease: ALIZE_EASE }}
                />
              )}

              {/* Compass Rose (Top Right) */}
              <g transform="translate(585, 58)" opacity="0.42">
                <circle cx="0" cy="0" r="20" fill="none" stroke="#0D2D40" strokeWidth="0.9" />
                <path d="M 0 -24 L 0 24 M -24 0 L 24 0" stroke="#0D2D40" strokeWidth="0.7" />
                <path d="M 0 -18 L 4 -4 L 0 -7 L -4 -4 Z" fill="#0D2D40" />
                <text
                  x="0"
                  y="-27"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill="#0D2D40"
                  letterSpacing="0.12em"
                >
                  N
                </text>
              </g>

              {/* Landmark Interactive Pins */}
              {props.milestones.map((m, idx) => {
                const isActive = activeItem?.id === m.id;
                return (
                  <g
                    key={m.id}
                    transform={`translate(${m.x}, ${m.y})`}
                    onMouseEnter={() => {
                      setActiveId(m.id);
                    }}
                    onClick={() => {
                      setActiveId(m.id);
                    }}
                    className="cursor-pointer"
                  >
                    {/* Invisible generous tap target */}
                    <circle cx="0" cy="0" r="20" fill="transparent" />

                    {/* Sonar Pulse Ring for Active Landmark */}
                    {isActive && (
                      <motion.circle
                        cx="0"
                        cy="0"
                        r="16"
                        fill="#356963"
                        initial={{ scale: 0.6, opacity: 0.45 }}
                        animate={{ scale: 1.75, opacity: 0 }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                      />
                    )}

                    {/* Outer Ring */}
                    <circle
                      cx="0"
                      cy="0"
                      r={isActive ? 10 : 6.5}
                      fill={isActive ? '#0D2D40' : '#F8F5EE'}
                      stroke={isActive ? '#B2D4CD' : '#0D2D40'}
                      strokeWidth={isActive ? 2.2 : 1.4}
                      className="transition-all duration-300"
                    />

                    {/* Index Dot/Number */}
                    <text
                      x="0"
                      y="3.2"
                      textAnchor="middle"
                      fontSize={isActive ? '8.5' : '7'}
                      fontWeight="700"
                      fill={isActive ? '#F0EBE1' : '#0D2D40'}
                    >
                      {idx + 1}
                    </text>

                    {/* Floating Label Pill when Active */}
                    {isActive && (
                      <g transform={`translate(${m.x > 420 ? -12 : 14}, ${m.y < 120 ? 22 : -14})`}>
                        <rect
                          x={m.x > 420 ? -136 : 0}
                          y="-13"
                          width="136"
                          height="24"
                          rx="12"
                          fill="#0D2D40"
                          opacity="0.94"
                        />
                        <text
                          x={m.x > 420 ? -68 : 68}
                          y="2"
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="600"
                          fill="#F0EBE1"
                          letterSpacing="0.06em"
                        >
                          {m.time}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Primary Origin Anchor: Alizé Residence (My Khe Beachfront) */}
              <g transform={`translate(${ALIZE_ORIGIN.x}, ${ALIZE_ORIGIN.y})`}>
                <motion.circle
                  cx="0"
                  cy="0"
                  r="14"
                  fill="#0D2D40"
                  initial={{ scale: 0.85, opacity: 0.4 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                />
                <circle cx="0" cy="0" r="9.5" fill="#0D2D40" stroke="#F0EBE1" strokeWidth="2.4" />
                <circle cx="0" cy="0" r="3" fill="#B2D4CD" />
                <g transform="translate(14, -4)">
                  <rect x="0" y="-12" width="136" height="32" rx="4" fill="#0D2D40" />
                  <text
                    x="10"
                    y="1"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#F0EBE1"
                    letterSpacing="0.1em"
                  >
                    {props.originLabel}
                  </text>
                  <text x="10" y="13" fontSize="7.2" fill="#B2D4CD" letterSpacing="0.04em">
                    {props.originSub}
                  </text>
                </g>
              </g>
            </svg>
          </div>

          {/* Active Milestone Summary Footer on Map */}
          <div className="min-h-[118px] border-t border-[#0D2D40]/12 bg-[#F8F5EE] px-5 py-4 sm:px-6 sm:py-5">
            <AnimatePresence mode="wait">
              {activeItem && (
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: ALIZE_EASE }}
                  className="flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center rounded-full bg-[#0D2D40] px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] text-[#F0EBE1] uppercase ${lexendPeta.className}`}
                      >
                        {activeItem.time}
                      </span>
                      <span
                        className={`text-[10px] font-medium tracking-[0.08em] text-[#356963] uppercase ${inter.className}`}
                      >
                        {props.routeFromLabel}
                      </span>
                    </div>
                  </div>
                  <h3
                    className={`text-lg font-medium tracking-[0.02em] text-[#0D2D40] uppercase sm:text-xl ${playfair.className}`}
                  >
                    {activeItem.label}
                  </h3>
                  <p
                    className={`text-xs leading-relaxed font-light text-[#0D2D40]/80 sm:text-sm ${inter.className}`}
                  >
                    {activeItem.description}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p
          className={`mt-3 text-center text-[11px] font-light tracking-wide text-[#0D2D40]/60 lg:text-left ${inter.className}`}
        >
          {props.hint}
        </p>
      </div>

      {/* Right 5 Cols: Interactive Destination Selector List */}
      <div className="flex flex-col divide-y divide-[#0D2D40]/12 border-y border-[#0D2D40]/15 lg:col-span-5">
        {props.milestones.map((item, idx) => {
          const isActive = activeItem?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => {
                setActiveId(item.id);
              }}
              onFocus={() => {
                setActiveId(item.id);
              }}
              onClick={() => {
                setActiveId(item.id);
              }}
              className={`group relative flex w-full cursor-pointer items-start gap-4 px-4 py-4 text-left transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-5 sm:py-5 ${
                isActive ? 'bg-[#0D2D40] text-[#F0EBE1]' : 'bg-transparent hover:bg-[#0D2D40]/5'
              }`}
            >
              {/* Index Number */}
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors duration-300 ${
                  isActive
                    ? 'border-[#B2D4CD] bg-[#B2D4CD] text-[#0D2D40]'
                    : 'border-[#0D2D40]/25 text-[#0D2D40]/70 group-hover:border-[#0D2D40]'
                } ${inter.className}`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h4
                    className={`text-sm font-medium tracking-[0.03em] uppercase transition-colors sm:text-base ${
                      isActive ? 'text-[#F0EBE1]' : 'text-[#0D2D40]'
                    } ${playfair.className}`}
                  >
                    {item.label}
                  </h4>
                  <span
                    className={`shrink-0 text-[9px] font-semibold tracking-[0.12em] uppercase ${
                      isActive ? 'text-[#B2D4CD]' : 'text-[#356963]'
                    } ${lexendPeta.className}`}
                  >
                    {item.time}
                  </span>
                </div>
                <p
                  className={`mt-1.5 line-clamp-2 text-xs leading-relaxed font-light transition-colors ${
                    isActive ? 'text-[#F0EBE1]/80' : 'text-[#0D2D40]/68'
                  } ${inter.className}`}
                >
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
