'use client';

import { inter } from '@/utils/Fonts';

type BlueprintVariant = '2br' | '3br' | 'penthouse';

function resolveVariant(bedrooms: number, typology?: string): BlueprintVariant {
  const normalized = typology?.toUpperCase() ?? '';
  if (normalized.includes('PENTHOUSE') || bedrooms >= 4) {
    return 'penthouse';
  }
  if (bedrooms <= 2) {
    return '2br';
  }
  return '3br';
}

function BlueprintRooms(props: {
  variant: BlueprintVariant;
  ink: string;
  accent: string;
  muted: string;
  fillSoft: string;
  fillLoggia: string;
}) {
  if (props.variant === '2br') {
    return (
      <g>
        {/* Wave-Sculpted Oceanfront Loggia */}
        <path
          d="M 56 84 Q 180 54 320 74 T 584 70 L 584 128 L 56 128 Z"
          fill={props.fillLoggia}
          stroke={props.accent}
          strokeWidth="1.5"
        />
        <text
          x="320"
          y="104"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          letterSpacing="0.2em"
          fill={props.ink}
        >
          WAVE OCEANFRONT LOGGIA · MY KHE VIEW
        </text>

        {/* Main Structural Envelope */}
        <rect
          x="56"
          y="128"
          width="528"
          height="228"
          fill={props.fillSoft}
          stroke={props.ink}
          strokeWidth="2.4"
        />

        {/* Living & Dining Salon */}
        <rect
          x="56"
          y="128"
          width="232"
          height="148"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.4"
        />
        <text
          x="172"
          y="198"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          letterSpacing="0.14em"
          fill={props.ink}
        >
          LIVING · DINING
        </text>
        <text x="172" y="216" textAnchor="middle" fontSize="10" fill={props.muted}>
          36.5 m² · H 3.4m
        </text>

        {/* Open Kitchen & Entry Foyer */}
        <rect
          x="56"
          y="276"
          width="232"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <rect
          x="86"
          y="298"
          width="96"
          height="24"
          rx="2"
          fill="none"
          stroke={props.accent}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <text
          x="134"
          y="314"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.accent}
        >
          KITCHEN ISLAND
        </text>
        <text
          x="236"
          y="320"
          textAnchor="middle"
          fontSize="9.5"
          letterSpacing="0.12em"
          fill={props.muted}
        >
          FOYER
        </text>

        {/* Master Suite */}
        <rect
          x="288"
          y="128"
          width="164"
          height="148"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.4"
        />
        <text
          x="370"
          y="198"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.ink}
        >
          MASTER SUITE
        </text>
        <text x="370" y="216" textAnchor="middle" fontSize="10" fill={props.muted}>
          24.0 m² · SEA FACING
        </text>

        {/* Bedroom 02 */}
        <rect
          x="452"
          y="128"
          width="132"
          height="148"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.4"
        />
        <text
          x="518"
          y="198"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.ink}
        >
          BEDROOM 02
        </text>
        <text x="518" y="216" textAnchor="middle" fontSize="10" fill={props.muted}>
          16.5 m²
        </text>

        {/* Bathrooms & Utility */}
        <rect
          x="288"
          y="276"
          width="148"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="362"
          y="320"
          textAnchor="middle"
          fontSize="10"
          letterSpacing="0.12em"
          fill={props.muted}
        >
          MASTER BATH · SPA
        </text>
        <rect
          x="436"
          y="276"
          width="148"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="510"
          y="320"
          textAnchor="middle"
          fontSize="10"
          letterSpacing="0.12em"
          fill={props.muted}
        >
          BATH 02 · LAUNDRY
        </text>
      </g>
    );
  }

  if (props.variant === 'penthouse') {
    return (
      <g>
        {/* Private Sky Pool & 270° Panoramic Terrace */}
        <path
          d="M 56 80 Q 190 48 340 68 T 584 62 L 584 134 L 56 134 Z"
          fill={props.fillLoggia}
          stroke={props.accent}
          strokeWidth="1.6"
        />
        <rect
          x="74"
          y="88"
          width="192"
          height="32"
          rx="16"
          fill="none"
          stroke={props.accent}
          strokeWidth="1.4"
          strokeDasharray="5 3"
        />
        <text
          x="170"
          y="108"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          letterSpacing="0.16em"
          fill={props.accent}
        >
          SKY JACUZZI / POOL
        </text>
        <text
          x="434"
          y="108"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          letterSpacing="0.18em"
          fill={props.ink}
        >
          PANORAMIC SOLARIUM TERRACE
        </text>

        {/* Main Envelope */}
        <rect
          x="56"
          y="134"
          width="528"
          height="222"
          fill={props.fillSoft}
          stroke={props.ink}
          strokeWidth="2.4"
        />

        {/* Grand Double-Height Salon */}
        <rect
          x="56"
          y="134"
          width="212"
          height="142"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.4"
        />
        <line
          x1="56"
          y1="134"
          x2="268"
          y2="276"
          stroke={props.muted}
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <line
          x1="268"
          y1="134"
          x2="56"
          y2="276"
          stroke={props.muted}
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <text
          x="162"
          y="198"
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="0.14em"
          fill={props.ink}
        >
          GRAND SALON · VOID
        </text>
        <text x="162" y="216" textAnchor="middle" fontSize="10" fill={props.muted}>
          68.0 m² · DOUBLE HEIGHT
        </text>

        {/* Master Wing */}
        <rect
          x="268"
          y="134"
          width="164"
          height="142"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.4"
        />
        <text
          x="350"
          y="198"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.ink}
        >
          MASTER SKY WING
        </text>
        <text x="350" y="216" textAnchor="middle" fontSize="10" fill={props.muted}>
          44.0 m² · WALK-IN CLOSET
        </text>

        {/* Suites 02 & 03 */}
        <rect
          x="432"
          y="134"
          width="152"
          height="71"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="508"
          y="174"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.ink}
        >
          OCEAN SUITE 02
        </text>
        <rect
          x="432"
          y="205"
          width="152"
          height="71"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="508"
          y="245"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.ink}
        >
          OCEAN SUITE 03
        </text>

        {/* Private Lift, Show Kitchen, Wine Cellar & Suite 04 */}
        <rect
          x="56"
          y="276"
          width="160"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="136"
          y="314"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={props.accent}
        >
          SHOW KITCHEN · WINE
        </text>
        <text x="136" y="330" textAnchor="middle" fontSize="9.5" fill={props.muted}>
          CALACATTA ISLAND
        </text>
        <rect
          x="216"
          y="276"
          width="132"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="282"
          y="320"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          letterSpacing="0.14em"
          fill={props.ink}
        >
          PRIVATE LIFT LOBBY
        </text>
        <rect
          x="348"
          y="276"
          width="118"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="407"
          y="320"
          textAnchor="middle"
          fontSize="10"
          letterSpacing="0.12em"
          fill={props.muted}
        >
          SPA BATH · SAUNA
        </text>
        <rect
          x="466"
          y="276"
          width="118"
          height="80"
          fill="none"
          stroke={props.ink}
          strokeWidth="1.2"
        />
        <text
          x="525"
          y="320"
          textAnchor="middle"
          fontSize="10"
          letterSpacing="0.12em"
          fill={props.ink}
        >
          SUITE 04
        </text>
      </g>
    );
  }

  return (
    <g>
      {/* Dual-Aspect Corner Wave Balcony (East + North) */}
      <path
        d="M 56 82 Q 200 50 350 72 T 584 68 L 584 128 L 56 128 Z"
        fill={props.fillLoggia}
        stroke={props.accent}
        strokeWidth="1.5"
      />
      <text
        x="320"
        y="104"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.2em"
        fill={props.ink}
      >
        CORNER WAVE LOGGIA · MY KHE & SON TRA PANORAMA
      </text>

      {/* Main Envelope */}
      <rect
        x="56"
        y="128"
        width="528"
        height="228"
        fill={props.fillSoft}
        stroke={props.ink}
        strokeWidth="2.4"
      />

      {/* Living & Dining Corner Salon */}
      <rect
        x="56"
        y="128"
        width="212"
        height="148"
        fill="none"
        stroke={props.ink}
        strokeWidth="1.4"
      />
      <text
        x="162"
        y="196"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="600"
        letterSpacing="0.14em"
        fill={props.ink}
      >
        CORNER LIVING · DINING
      </text>
      <text x="162" y="214" textAnchor="middle" fontSize="10" fill={props.muted}>
        46.0 m² · DUAL ASPECT
      </text>

      {/* Bedroom 01 */}
      <rect
        x="268"
        y="128"
        width="154"
        height="114"
        fill="none"
        stroke={props.ink}
        strokeWidth="1.3"
      />
      <text
        x="345"
        y="182"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="600"
        letterSpacing="0.12em"
        fill={props.ink}
      >
        BEDROOM 01
      </text>
      <text x="345" y="198" textAnchor="middle" fontSize="9.5" fill={props.muted}>
        18.5 m²
      </text>

      {/* Bedroom 02 */}
      <rect
        x="422"
        y="128"
        width="162"
        height="114"
        fill="none"
        stroke={props.ink}
        strokeWidth="1.3"
      />
      <text
        x="503"
        y="182"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="600"
        letterSpacing="0.12em"
        fill={props.ink}
      >
        BEDROOM 02
      </text>
      <text x="503" y="198" textAnchor="middle" fontSize="9.5" fill={props.muted}>
        17.0 m²
      </text>

      {/* Kitchen & Foyer */}
      <rect
        x="56"
        y="276"
        width="212"
        height="80"
        fill="none"
        stroke={props.ink}
        strokeWidth="1.2"
      />
      <rect
        x="78"
        y="298"
        width="102"
        height="24"
        rx="2"
        fill="none"
        stroke={props.accent}
        strokeWidth="1.2"
        strokeDasharray="4 3"
      />
      <text
        x="129"
        y="314"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="600"
        letterSpacing="0.12em"
        fill={props.accent}
      >
        KITCHEN BAR
      </text>
      <text
        x="224"
        y="320"
        textAnchor="middle"
        fontSize="9.5"
        letterSpacing="0.12em"
        fill={props.muted}
      >
        ENTRY
      </text>

      {/* Master Ocean Suite + En-suite Bath */}
      <rect
        x="268"
        y="242"
        width="198"
        height="114"
        fill="none"
        stroke={props.ink}
        strokeWidth="1.4"
      />
      <text
        x="367"
        y="294"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        letterSpacing="0.12em"
        fill={props.ink}
      >
        MASTER OCEAN SUITE
      </text>
      <text x="367" y="312" textAnchor="middle" fontSize="10" fill={props.muted}>
        29.5 m² · SEA-VIEW TUB
      </text>

      <rect
        x="466"
        y="242"
        width="118"
        height="114"
        fill="none"
        stroke={props.ink}
        strokeWidth="1.2"
      />
      <text
        x="525"
        y="294"
        textAnchor="middle"
        fontSize="10"
        fontWeight="600"
        letterSpacing="0.12em"
        fill={props.muted}
      >
        EN-SUITE BATH
      </text>
      <text x="525" y="312" textAnchor="middle" fontSize="9.5" fill={props.muted}>
        VILLEROY & BOCH
      </text>
    </g>
  );
}

/**
 * Architectural 2D CAD floorplan blueprint schematic rendered in the Alizé brand palette.
 * Provides authentic technical plan visuals for apartment details and floorplan 2D inspection.
 * @param props Unit specs, typology, and light/dark blueprint theme.
 * @returns Crisp responsive architectural SVG blueprint with compass rose and scale bar.
 */
export function ArchitecturalBlueprint(props: {
  bedrooms: number;
  area: number;
  balconyArea?: number;
  unitCode: string;
  typology?: string;
  floorLabel?: string;
  theme?: 'light' | 'dark';
  ariaLabel: string;
}) {
  const isDark = props.theme === 'dark';
  const variant = resolveVariant(props.bedrooms, props.typology);

  const ink = isDark ? '#F0EBE1' : '#0D2D40';
  const accent = isDark ? '#B2D4CD' : '#356963';
  const muted = isDark ? 'rgba(240, 235, 225, 0.72)' : 'rgba(13, 45, 64, 0.72)';
  const grid = isDark ? 'rgba(178, 212, 205, 0.12)' : 'rgba(13, 45, 64, 0.08)';
  const fillSoft = isDark ? 'rgba(240, 235, 225, 0.05)' : 'rgba(240, 235, 225, 0.65)';
  const fillLoggia = isDark ? 'rgba(178, 212, 205, 0.18)' : 'rgba(178, 212, 205, 0.35)';

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
        isDark ? 'bg-[#0A2232] text-[#F0EBE1]' : 'bg-[#F8F5EE] text-[#0D2D40]'
      } ${inter.className}`}
    >
      <svg
        viewBox="0 0 640 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={props.ariaLabel}
        className="h-full w-full"
      >
        <title>{props.ariaLabel}</title>
        <defs>
          <pattern
            id={`cad-grid-${props.theme ?? 'light'}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={grid} strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* Architectural CAD Grid Background */}
        <rect width="640" height="420" fill={`url(#cad-grid-${props.theme ?? 'light'})`} />

        {/* Outer Technical Sheet Border */}
        <rect
          x="16"
          y="16"
          width="608"
          height="388"
          stroke={accent}
          strokeOpacity="0.4"
          strokeWidth="1"
        />

        {/* Top Technical Header Strip */}
        <text x="34" y="42" fontSize="10" fontWeight="700" letterSpacing="0.2em" fill={accent}>
          ALIZÉ RESIDENCE · ARCHITECTURAL PLAN 2D (CAD)
        </text>
        <text
          x="606"
          y="42"
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          letterSpacing="0.16em"
          fill={muted}
        >
          {props.unitCode}
          {props.floorLabel ? ` · ${props.floorLabel}` : ''}
        </text>

        {/* Dimension Rail (Left & Top) */}
        <line
          x1="40"
          y1="128"
          x2="40"
          y2="356"
          stroke={accent}
          strokeWidth="0.9"
          strokeOpacity="0.7"
        />
        <line x1="35" y1="128" x2="45" y2="128" stroke={accent} strokeWidth="0.9" />
        <line x1="35" y1="356" x2="45" y2="356" stroke={accent} strokeWidth="0.9" />

        {/* Main Room Schematic */}
        <BlueprintRooms
          variant={variant}
          ink={ink}
          accent={accent}
          muted={muted}
          fillSoft={fillSoft}
          fillLoggia={fillLoggia}
        />

        {/* Structural Corner Columns */}
        {[
          [56, 128],
          [288, 128],
          [584, 128],
          [56, 356],
          [288, 356],
          [584, 356],
        ].map(([cx, cy], idx) => (
          <rect key={idx} x={(cx ?? 0) - 4} y={(cy ?? 0) - 4} width="8" height="8" fill={ink} />
        ))}

        {/* Bottom Architectural Title Block + Compass Rose */}
        <line
          x1="34"
          y1="372"
          x2="606"
          y2="372"
          stroke={accent}
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Scale Bar */}
        <g transform="translate(34, 382)">
          <rect x="0" y="6" width="32" height="4" fill={ink} />
          <rect x="32" y="6" width="32" height="4" fill="none" stroke={ink} strokeWidth="1" />
          <rect x="64" y="6" width="32" height="4" fill={ink} />
          <text x="0" y="2" fontSize="8.5" fontWeight="600" letterSpacing="0.14em" fill={muted}>
            SCALE 1:100 · 0 — 3M — 6M
          </text>
        </g>

        {/* Area Summary */}
        <text
          x="320"
          y="392"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          letterSpacing="0.16em"
          fill={ink}
        >
          NSA {props.area} M²{props.balconyArea ? ` · LOGGIA ${props.balconyArea} M²` : ''} ·{' '}
          {props.bedrooms} BR
        </text>

        {/* Compass Rose (East -> Oceanfront) */}
        <g transform="translate(574, 388)">
          <circle cx="0" cy="0" r="11" stroke={accent} strokeWidth="1" fill="none" />
          <path d="M 0 -9 L 3 0 L 0 9 L -3 0 Z" fill={accent} />
          <text
            x="-18"
            y="3"
            textAnchor="end"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="0.12em"
            fill={accent}
          >
            E · SEA
          </text>
        </g>
      </svg>
    </div>
  );
}
