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
      'Căn hộ góc 3 phòng ngủ hai mặt thoáng hướng biển Mỹ Khê và bán đảo Sơn Trà, sở hữu ban công lượn sóng rộng 24m² đón trọn gió Tín Phong.',
    benefits: [
      'Hồ bơi vô cực & Gym',
      'Kính Low-E 3 lớp',
      'Điều hòa Daikin VRV',
      'Hầm đỗ xe sạc EV',
      'Nhà thông minh',
      'Đá tự nhiên Travertine',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1200',
    ],
    translations: {
      en: {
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
      },
      zh: {
        description:
          '三居双面采光海景边套公馆，配备 24 平方米流线型波浪观海阳台，尽揽美溪海滩与山茶半岛全景。',
        benefits: [
          '天际无边际泳池与健身房',
          '三层 Low-E 隔热隔音玻璃',
          '大金 VRV 中央空调',
          '地下新能源充电车位',
          '全屋智能家居',
          '天然洞石饰面',
          '德国唯宝卫浴',
          '施耐德电气',
        ],
      },
    },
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
      'Căn hộ góc 3 phòng ngủ tầng 18 với phòng khách - phòng ăn mở thoáng rộng và ban công đón bình minh 32m² nhìn trực diện biển Đông.',
    benefits: [
      'Hồ bơi vô cực & Gym',
      'Kính Low-E 3 lớp',
      'Điều hòa Daikin VRV',
      'Hầm đỗ xe sạc EV',
      'Nhà thông minh',
      'Đá tự nhiên Travertine',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=1200',
    ],
    translations: {
      en: {
        description:
          'Elevated 3-bedroom corner oceanfront residence on Floor 18 featuring an open dining salon and expansive 32m² sunrise balcony.',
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
      },
      zh: {
        description:
          '位于 18 层的尊贵三居一线海景边套，拥有宽敞开放式客餐厅及 32 平方米朝东观日出景观露台。',
        benefits: [
          '天际无边际泳池与健身房',
          '三层 Low-E 隔热隔音玻璃',
          '大金 VRV 中央空调',
          '地下新能源充电车位',
          '全屋智能家居',
          '天然洞石饰面',
          '德国唯宝卫浴',
          '施耐德电气',
        ],
      },
    },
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
      'Căn hộ biển 2 phòng ngủ tầng cao được thiết kế đón gió tự nhiên với ban công lượn sóng 18m² mở trọn đường chân trời Mỹ Khê.',
    benefits: [
      'Hồ bơi vô cực & Gym',
      'Kính Low-E 3 lớp',
      'Điều hòa Daikin VRV',
      'Hầm đỗ xe sạc EV',
      'Nhà thông minh',
      'Đá tự nhiên Travertine',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1200',
    ],
    translations: {
      en: {
        description:
          'High-floor 2-bedroom beachfront suite designed to capture natural trade winds with an 18m² wave loggia facing unobstructed East Sea horizons.',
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
      },
      zh: {
        description:
          '高层两居一线海景套房，配备 18 平方米波浪弧形观海阳台，自然信风穿堂而过，无遮挡俯瞰东海海平线。',
        benefits: [
          '天际无边际泳池与健身房',
          '三层 Low-E 隔热隔音玻璃',
          '大金 VRV 中央空调',
          '地下新能源充电车位',
          '全屋智能家居',
          '天然洞石饰面',
          '德国唯宝卫浴',
          '施耐德电气',
        ],
      },
    },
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
      'Penthouse Duplex thông tầng 6.8m tại tầng 36 với sân thượng riêng 68m², sảnh thang máy riêng và tầm nhìn biển Panorama 270°.',
    benefits: [
      'Sân thượng trên không riêng',
      'Thông tầng 6.8m',
      'Sảnh thang máy riêng',
      'Hầm đỗ xe sạc EV',
      'Nhà thông minh',
      'Kính Low-E 3 lớp',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
    ],
    translations: {
      en: {
        description:
          'Double-height Penthouse Duplex crowning the 36th floor with a 6.8m void atrium, 68m² private rooftop solarium, and 270° ocean vistas.',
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
      },
      zh: {
        description:
          '伫立于 36 层的双层挑空复式顶层公馆，拥有 6.8 米挑高中庭、68 平方米私人屋顶日光露台与 270° 环幕海景。',
        benefits: [
          '私属空中观景露台',
          '6.8 米双层挑高中庭',
          '专属独立电梯前厅',
          '地下新能源充电车位',
          '全屋智能家居',
          '三层 Low-E 隔热隔音玻璃',
          '德国唯宝卫浴',
          '施耐德电气',
        ],
      },
    },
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
      'Dinh thự Sky Villa độc bản chiếm trọn tầng cao nhất với hồ bơi riêng trên không, thang máy riêng và tầm nhìn 360° ôm trọn biển Mỹ Khê.',
    benefits: [
      'Hồ bơi riêng trên không',
      'Sảnh thang máy riêng',
      'Tầm nhìn biển 360°',
      'Hầm đỗ xe sạc EV',
      'Nhà thông minh',
      'Kính Low-E 3 lớp',
      'Villeroy & Boch',
      'Schneider Electric',
    ],
    gallery: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=80&w=1200',
    ],
    translations: {
      en: {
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
      },
      zh: {
        description:
          '独占顶层的旗舰级空中别墅，配备私属天际泳池、专属独立电梯入户以及 360° 无遮挡美溪海滩环幕海景。',
        benefits: [
          '私属天际无边际泳池',
          '专属独立电梯前厅',
          '360° 环幕海景视野',
          '地下新能源充电车位',
          '全屋智能家居',
          '三层 Low-E 隔热隔音玻璃',
          '德国唯宝卫浴',
          '施耐德电气',
        ],
      },
    },
  },
];

const LEGACY_BLOCK_PATTERN = /^B\d+$/iu;
const LEGACY_NUMBER_SET = new Set(['011', '012', '031', '032', '033']);

/**
 * Localizes a single apartment's description and benefits for the active locale.
 * @param apartment - Base apartment record.
 * @param locale - Active locale code (`vi`, `en`, or `zh`).
 * @returns Apartment record with localized copy applied.
 */
function getLocalizedApartment(apartment: ApartmentData, locale: string): ApartmentData {
  const tr = apartment.translations?.[locale];
  if (!tr) {
    return apartment;
  }

  return {
    ...apartment,
    description: tr.description ?? apartment.description,
    benefits: tr.benefits && tr.benefits.length > 0 ? tr.benefits : apartment.benefits,
  };
}

/**
 * Returns the default apartment collection localized for the active locale.
 * @param locale - Active locale code (`vi`, `en`, or `zh`).
 * @returns Localized default apartments list.
 */
export function getLocalizedApartments(locale: string): ApartmentData[] {
  return APARTMENTS_DATA.map((apt) => getLocalizedApartment(apt, locale));
}

function isLegacyWpApartment(item: ApartmentData): boolean {
  const normalizedFloor = item.floor.trim();
  const normalizedBlock = item.block.trim();
  const normalizedNumber = item.number.trim();

  if (LEGACY_BLOCK_PATTERN.test(normalizedBlock)) {
    return true;
  }

  if (normalizedFloor === '0' || normalizedFloor === '00') {
    return true;
  }

  if (LEGACY_NUMBER_SET.has(normalizedNumber)) {
    return true;
  }

  return false;
}

/**
 * Sanitizes remote WordPress apartment records against stale low-rise template seeds
 * (`B1`/`B3`, `floor: 0`, legacy unit numbers `011`–`033`, or missing terrace values)
 * while preserving genuine high-rise updates from WordPress.
 * @param remoteItems - Mapped apartment records returned from WordPress.
 * @param locale - Active locale code for localized fallback copy.
 * @returns Clean, consistent apartment list for rendering.
 */
export function sanitizeWpApartments(
  remoteItems: ApartmentData[],
  locale: string,
): ApartmentData[] {
  if (remoteItems.length === 0) {
    return getLocalizedApartments(locale);
  }

  const fallbackById = new Map(
    getLocalizedApartments(locale).map((apartment) => [apartment.id, apartment]),
  );

  return remoteItems.map((item) => {
    const fallback = fallbackById.get(item.id);
    if (fallback && isLegacyWpApartment(item)) {
      return {
        ...fallback,
        wpLink: item.wpLink ?? fallback.wpLink,
      };
    }

    if (fallback && !item.terrace && fallback.terrace) {
      return {
        ...item,
        terrace: fallback.terrace,
      };
    }

    return item;
  });
}

/**
 * Formats an apartment floor value consistently across cards and detail views.
 * @param options - Floor string and localized label builders.
 * @returns Human-readable floor label (e.g. `TẦNG 12`, `TẦNG PENTHOUSE`, `FLOOR 12`, `12 层`).
 */
export function formatApartmentFloor(options: {
  floor: string;
  formatNumberedFloor: (floor: string) => string;
  penthouseLabel: string;
  groundLabel: string;
}): string {
  const normalized = options.floor.trim().toUpperCase();
  if (normalized === 'PH' || normalized === 'PENTHOUSE') {
    return options.penthouseLabel;
  }
  if (normalized === '0' || normalized === '00' || normalized === 'G') {
    return options.groundLabel;
  }
  return options.formatNumberedFloor(options.floor.trim());
}
