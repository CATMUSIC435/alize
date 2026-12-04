type LocalizedApartmentData = {
  description?: string;
  benefits?: string[];
};

export type ApartmentData = {
  id: string;
  typology: string;
  completion: string;
  image: string;
  number: string;
  block: string;
  floor: string;
  bedrooms: number;
  area: number;
  terrace?: number;
  garden?: number;
  description?: string;
  benefits?: string[];
  gallery?: string[];
  wpLink?: string;
  translations?: Record<string, LocalizedApartmentData>;
};

export const APARTMENTS_DATA: ApartmentData[] = [
  {
    id: '011',
    typology: 'GROUND_FLOOR_BASEMENT',
    completion: '4Q 2026',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=600',
    number: '1201',
    block: 'Tower A',
    floor: '12',
    bedrooms: 3,
    area: 142,
    terrace: 24,
    description:
      'Dual-aspect 3-bedroom oceanfront residence with a 24m² wave-sculpted loggia framing panoramic views of My Khe Beach and Son Tra Peninsula.',
    benefits: [
      'Sky infinity pool & gym',
      'Low-E 3-layer glass',
      'Daikin VRV',
      'Basement EV parking',
      'Smart Home',
      'Natural travertine',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1200',
    ],
  },
  {
    id: '012',
    typology: 'GROUND_FLOOR_BASEMENT',
    completion: '4Q 2026',
    image:
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=600',
    number: '1802',
    block: 'Tower A',
    floor: '18',
    bedrooms: 3,
    area: 178,
    terrace: 32,
    description:
      'Elevated 3-bedroom corner oceanfront residence on Floor 18 featuring an open dining salon and expansive sunrise balcony.',
    benefits: [
      'Sky infinity pool & gym',
      'Low-E 3-layer glass',
      'Daikin VRV',
      'Basement EV parking',
      'Smart Home',
      'Natural travertine',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=1200',
    ],
  },
  {
    id: '031',
    typology: 'FIRST_FLOOR',
    completion: '4Q 2026',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=600',
    number: '2205',
    block: 'Tower A',
    floor: '22',
    bedrooms: 2,
    area: 104,
    terrace: 18,
    description:
      'High-floor 2-bedroom beachfront suite designed to capture natural trade winds and unobstructed East Sea horizons.',
    benefits: [
      'Sky infinity pool & gym',
      'Low-E 3-layer glass',
      'Daikin VRV',
      'Basement EV parking',
      'Smart Home',
      'Natural travertine',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1200',
    ],
  },
  {
    id: '032',
    typology: 'PENTHOUSE',
    completion: '4Q 2026',
    image:
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=600',
    number: '3601',
    block: 'Tower A',
    floor: '36',
    bedrooms: 4,
    area: 244,
    terrace: 68,
    description:
      'Double-height Penthouse Duplex crowning the 36th floor with 6.8m void atrium, private rooftop solarium, and 270° ocean vistas.',
    benefits: [
      'Private sky terrace',
      '6.8m double-height void',
      'Dedicated lift lobby',
      'Basement EV parking',
      'Smart Home',
      'Low-E 3-layer glass',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
    ],
  },
  {
    id: '033',
    typology: 'PENTHOUSE',
    completion: '4Q 2026',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=600',
    number: '3801',
    block: 'Tower A',
    floor: 'PH',
    bedrooms: 4,
    area: 300,
    terrace: 85,
    description:
      'Signature full-floor Sky Villa with private sky pool, dedicated elevator access, and uninterrupted 360° panoramas over My Khe Beach.',
    benefits: [
      'Private sky pool',
      'Dedicated lift lobby',
      '360° sea panorama',
      'Basement EV parking',
      'Smart Home',
      'Low-E 3-layer glass',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=1200',
    ],
  },
];
