import { LOCAL_BUSINESS_CONFIG } from '@/utils/Seo';

type NavMenuItem = {
  id: string;
  number: string;
  href: string;
  title: string;
  sub: string;
  image: string;
  enabled: boolean;
  showInFooter: boolean;
  isExternal: boolean;
};

type NavSocialLink = {
  id: string;
  label: string;
  url: string;
  enabled: boolean;
};

export type NavigationConfig = {
  items: NavMenuItem[];
  footerItems: NavMenuItem[];
  headerCta: {
    primaryHref: string;
    primaryLabel: string;
    secondaryHref: string;
    secondaryLabel: string;
  };
  tagline: string;
  contact: {
    phone: string;
    displayPhone: string;
    email: string;
    address: string;
    mapUrl: string;
  };
  coordinates: string;
  quickLink: {
    href: string;
    label: string;
  };
  socials: NavSocialLink[];
};

type RawWpNavItem = {
  id?: string;
  href?: string;
  enabled?: boolean;
  show_in_footer?: boolean;
  title_vi?: string;
  title_en?: string;
  title_zh?: string;
  sub_vi?: string;
  sub_en?: string;
  sub_zh?: string;
  image?: string;
};

export type RawWpNavigationResponse = {
  items?: RawWpNavItem[];
  header_cta?: {
    primary_href?: string;
    primary_label_vi?: string;
    primary_label_en?: string;
    primary_label_zh?: string;
    secondary_href?: string;
    secondary_label_vi?: string;
    secondary_label_en?: string;
    secondary_label_zh?: string;
  };
  meta?: {
    tagline_vi?: string;
    tagline_en?: string;
    tagline_zh?: string;
    phone?: string;
    display_phone?: string;
    email?: string;
    address_vi?: string;
    address_en?: string;
    address_zh?: string;
    map_url?: string;
    coordinates_vi?: string;
    coordinates_en?: string;
    coordinates_zh?: string;
    quick_link_href?: string;
    quick_link_label_vi?: string;
    quick_link_label_en?: string;
    quick_link_label_zh?: string;
  };
  socials?: {
    id?: string;
    label?: string;
    url?: string;
    enabled?: boolean;
  }[];
};

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1400';

const DEFAULT_RAW_ITEMS: RawWpNavItem[] = [
  {
    id: 'home',
    href: '/',
    enabled: true,
    show_in_footer: false,
    title_vi: 'TRANG CHỦ',
    title_en: 'HOME',
    title_zh: '首页',
    sub_vi: 'MỘT NƠI ĐỂ TRỞ VỀ — BỜ BIỂN MỸ KHÊ',
    sub_en: 'A PLACE TO RETURN TO — MY KHE BEACH',
    sub_zh: '一处心之归所 — 岘港美溪海滩',
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'apartments',
    href: '/apartments',
    enabled: true,
    show_in_footer: true,
    title_vi: 'BỘ SƯU TẬP CĂN HỘ',
    title_en: 'RESIDENCES COLLECTION',
    title_zh: '公馆臻藏',
    sub_vi: 'CĂN HỘ BIỂN & PENTHOUSE THƯỢNG LƯU',
    sub_en: 'OCEANFRONT RESIDENCES & PENTHOUSES',
    sub_zh: '一线滨海奢华公馆与顶层复式',
    image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'floorplans',
    href: '/floorplans',
    enabled: true,
    show_in_footer: true,
    title_vi: 'MẶT BẰNG & PHỐI CẢNH',
    title_en: 'FLOOR PLANS & PERSPECTIVES',
    title_zh: '平面规划与户型图',
    sub_vi: 'SƠ ĐỒ PHÂN TẦNG & CĂN HỘ',
    sub_en: 'VERTICAL ZONING & SUITES',
    sub_zh: '空间垂直分区与套房',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'gallery',
    href: '/gallery',
    enabled: true,
    show_in_footer: true,
    title_vi: 'THƯ VIỆN HÌNH ẢNH',
    title_en: 'VISUAL GALLERY',
    title_zh: '视觉画廊',
    sub_vi: 'KIẾN TRÚC & PHỐI CẢNH 4K',
    sub_en: '4K ARCHITECTURAL ARCHIVE',
    sub_zh: '4K 建筑艺术与漫游',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'news',
    href: '/news',
    enabled: true,
    show_in_footer: true,
    title_vi: 'NHẬT KÝ & TIN TỨC',
    title_en: 'JOURNAL & NEWS',
    title_zh: '专栏与动态',
    sub_vi: 'TIẾN ĐỘ THI CÔNG & KIẾN TRÚC',
    sub_en: 'CONSTRUCTION PROGRESS & ARCHITECTURE',
    sub_zh: '工程进展与当代建筑哲学',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'legal',
    href: '/legal',
    enabled: true,
    show_in_footer: true,
    title_vi: 'TÀI LIỆU PHÁP LÝ',
    title_en: 'LEGAL DOSSIER',
    title_zh: '法定合规文件',
    sub_vi: 'MINH BẠCH & BẢO CHỨNG 100%',
    sub_en: '100% STATUTORY TRANSPARENCY',
    sub_zh: '100% 权威确权与公开透明',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'sales-kit',
    href: '/sales-kit',
    enabled: false,
    show_in_footer: false,
    title_vi: 'TÀI LIỆU BÁN HÀNG',
    title_en: 'SALES KIT & BROCHURE',
    title_zh: '销售资料包',
    sub_vi: 'BROCHURE 4K, BẢNG GIÁ & CHÍNH SÁCH',
    sub_en: '4K BROCHURE, PRICE LIST & POLICIES',
    sub_zh: '4K 官方楼书、价格表与认购政策',
    image:
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'faq',
    href: '/faq',
    enabled: true,
    show_in_footer: true,
    title_vi: 'CÂU HỎI THƯỜNG GẶP',
    title_en: 'FREQUENTLY ASKED QUESTIONS',
    title_zh: '常见问题解答',
    sub_vi: 'GIẢI ĐÁP PHÁP LÝ, VẬN HÀNH & ĐẦU TƯ',
    sub_en: 'LEGAL, OPERATIONS & INVESTMENT GUIDE',
    sub_zh: '产权法务、托管收益与置业指南',
    image:
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=85&w=1400',
  },
  {
    id: 'contact',
    href: '/contact',
    enabled: true,
    show_in_footer: true,
    title_vi: 'ĐẶT LỊCH HẸN TƯ VẤN',
    title_en: 'BOOK A PRIVATE VISIT',
    title_zh: '预约私人品鉴',
    sub_vi: 'ĐẶC QUYỀN TIẾP ĐÓN RIÊNG TƯ',
    sub_en: 'BESPOKE CONCIERGE & APPOINTMENTS',
    sub_zh: '专属贵宾接待与管家服务',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=85&w=1400',
  },
];

function nonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed;
}

function pickLocalized(
  locale: string,
  vi: string | undefined,
  en: string | undefined,
  zh: string | undefined,
  fallback: string,
): string {
  if (locale === 'en') {
    return nonEmpty(en) ?? nonEmpty(vi) ?? fallback;
  }
  if (locale === 'zh') {
    return nonEmpty(zh) ?? nonEmpty(en) ?? nonEmpty(vi) ?? fallback;
  }
  return nonEmpty(vi) ?? nonEmpty(en) ?? fallback;
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//iu.test(href) || href.startsWith('mailto:') || href.startsWith('tel:');
}

function normalizeHref(rawHref: string | undefined): string {
  const trimmed = rawHref?.trim() ?? '';
  if (!trimmed) {
    return '/';
  }
  if (isExternalHref(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }
  return `/${trimmed}`;
}

function resolveHref(rawHref: string | undefined, fallback: string): string {
  const value = nonEmpty(rawHref);
  return value ? normalizeHref(value) : fallback;
}

function mapRawItems(
  rawItems: RawWpNavItem[],
  locale: string,
): {
  menuItems: NavMenuItem[];
  footerItems: NavMenuItem[];
} {
  const allMapped = rawItems.map((item, idx) => {
    const href = normalizeHref(item.href);
    return {
      id: nonEmpty(item.id) ?? `nav-${idx + 1}`,
      number: String(idx + 1).padStart(2, '0'),
      href,
      title: pickLocalized(locale, item.title_vi, item.title_en, item.title_zh, href),
      sub: pickLocalized(locale, item.sub_vi, item.sub_en, item.sub_zh, ''),
      image: nonEmpty(item.image) ?? DEFAULT_FALLBACK_IMAGE,
      enabled: item.enabled !== false,
      showInFooter: Boolean(item.show_in_footer),
      isExternal: isExternalHref(href),
    };
  });

  const menuItems = allMapped
    .filter((item) => item.enabled)
    .map((item, idx) => ({
      ...item,
      number: String(idx + 1).padStart(2, '0'),
    }));

  const footerItems = allMapped.filter((item) => item.showInFooter);

  return { menuItems, footerItems };
}

export function getDefaultNavigation(locale: string): NavigationConfig {
  const { menuItems, footerItems } = mapRawItems(DEFAULT_RAW_ITEMS, locale);

  return {
    items: menuItems,
    footerItems,
    headerCta: {
      primaryHref: '/apartments',
      primaryLabel: pickLocalized(
        locale,
        'CHỌN MỘT CĂN HỘ',
        'SELECT AN APARTMENT',
        '精选海景公馆',
        'CHỌN MỘT CĂN HỘ',
      ),
      secondaryHref: '/contact',
      secondaryLabel: pickLocalized(locale, 'Liên hệ', 'Contact', '联系我们', 'Liên hệ'),
    },
    tagline: pickLocalized(
      locale,
      'THÁP CONDOTEL 39 TẦNG MẶT BIỂN MỸ KHÊ',
      '39-STOREY OCEANFRONT TOWER • MY KHE',
      '美溪海滩 39 层一线海景奢华公馆',
      'THÁP CONDOTEL 39 TẦNG MẶT BIỂN MỸ KHÊ',
    ),
    contact: {
      phone: LOCAL_BUSINESS_CONFIG.telephone,
      displayPhone: LOCAL_BUSINESS_CONFIG.displayPhone,
      email: LOCAL_BUSINESS_CONFIG.email,
      address: pickLocalized(
        locale,
        'Võ Nguyên Giáp, Bãi biển Mỹ Khê, Đà Nẵng',
        'Vo Nguyen Giap, My Khe Beach, Da Nang',
        '岘港 武元甲路 美溪海滩',
        'Võ Nguyên Giáp, Bãi biển Mỹ Khê, Đà Nẵng',
      ),
      mapUrl: LOCAL_BUSINESS_CONFIG.hasMap,
    },
    coordinates: pickLocalized(
      locale,
      '16°03\'42.1"N 108°14\'36.6"E — MỸ KHÊ • ĐÀ NẴNG',
      '16°03\'42.1"N 108°14\'36.6"E — MY KHE • DA NANG',
      '16°03\'42.1"N 108°14\'36.6"E — 美溪海滩 • 岘港',
      '16°03\'42.1"N 108°14\'36.6"E — MỸ KHÊ • ĐÀ NẴNG',
    ),
    quickLink: {
      href: '/apartments',
      label: pickLocalized(locale, 'Bộ sưu tập', 'Residences', '海景公馆', 'Bộ sưu tập'),
    },
    socials: [
      {
        id: 'instagram',
        label: 'Instagram',
        url: 'https://www.instagram.com/alizeresidence.danang',
        enabled: true,
      },
      {
        id: 'facebook',
        label: 'Facebook',
        url: 'https://www.facebook.com/alizeresidence.danang',
        enabled: true,
      },
    ],
  };
}

function mapSocials(
  rawSocials: RawWpNavigationResponse['socials'],
  defaultSocials: NavSocialLink[],
): NavSocialLink[] {
  if (!Array.isArray(rawSocials)) {
    return defaultSocials;
  }

  return rawSocials
    .filter((s) => s.enabled !== false && Boolean(nonEmpty(s.label)) && Boolean(nonEmpty(s.url)))
    .map((s, idx) => ({
      id: nonEmpty(s.id) ?? `social-${idx}`,
      label: nonEmpty(s.label) ?? 'Social',
      url: nonEmpty(s.url) ?? '#',
      enabled: true,
    }));
}

function mapHeaderCta(
  cta: RawWpNavigationResponse['header_cta'],
  locale: string,
  defaultCta: NavigationConfig['headerCta'],
): NavigationConfig['headerCta'] {
  return {
    primaryHref: resolveHref(cta?.primary_href, defaultCta.primaryHref),
    primaryLabel: pickLocalized(
      locale,
      cta?.primary_label_vi,
      cta?.primary_label_en,
      cta?.primary_label_zh,
      defaultCta.primaryLabel,
    ),
    secondaryHref: resolveHref(cta?.secondary_href, defaultCta.secondaryHref),
    secondaryLabel: pickLocalized(
      locale,
      cta?.secondary_label_vi,
      cta?.secondary_label_en,
      cta?.secondary_label_zh,
      defaultCta.secondaryLabel,
    ),
  };
}

function mapContact(
  meta: RawWpNavigationResponse['meta'],
  locale: string,
  defaultContact: NavigationConfig['contact'],
): NavigationConfig['contact'] {
  return {
    phone: nonEmpty(meta?.phone) ?? defaultContact.phone,
    displayPhone: nonEmpty(meta?.display_phone) ?? defaultContact.displayPhone,
    email: nonEmpty(meta?.email) ?? defaultContact.email,
    address: pickLocalized(
      locale,
      meta?.address_vi,
      meta?.address_en,
      meta?.address_zh,
      defaultContact.address,
    ),
    mapUrl: nonEmpty(meta?.map_url) ?? defaultContact.mapUrl,
  };
}

function mapQuickLink(
  meta: RawWpNavigationResponse['meta'],
  locale: string,
  defaultQuickLink: NavigationConfig['quickLink'],
): NavigationConfig['quickLink'] {
  return {
    href: resolveHref(meta?.quick_link_href, defaultQuickLink.href),
    label: pickLocalized(
      locale,
      meta?.quick_link_label_vi,
      meta?.quick_link_label_en,
      meta?.quick_link_label_zh,
      defaultQuickLink.label,
    ),
  };
}

export function mapNavigationResponse(
  remote: RawWpNavigationResponse | null,
  locale: string,
): NavigationConfig {
  const defaults = getDefaultNavigation(locale);
  if (!remote) {
    return defaults;
  }

  const rawItems =
    Array.isArray(remote.items) && remote.items.length > 0 ? remote.items : DEFAULT_RAW_ITEMS;
  const { menuItems, footerItems } = mapRawItems(rawItems, locale);
  const { meta } = remote;

  return {
    items: menuItems.length > 0 ? menuItems : defaults.items,
    footerItems: footerItems.length > 0 ? footerItems : defaults.footerItems,
    headerCta: mapHeaderCta(remote.header_cta, locale, defaults.headerCta),
    tagline: pickLocalized(
      locale,
      meta?.tagline_vi,
      meta?.tagline_en,
      meta?.tagline_zh,
      defaults.tagline,
    ),
    contact: mapContact(meta, locale, defaults.contact),
    coordinates: pickLocalized(
      locale,
      meta?.coordinates_vi,
      meta?.coordinates_en,
      meta?.coordinates_zh,
      defaults.coordinates,
    ),
    quickLink: mapQuickLink(meta, locale, defaults.quickLink),
    socials: mapSocials(remote.socials, defaults.socials),
  };
}
