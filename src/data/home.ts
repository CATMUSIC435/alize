type HomeSlideSpec = {
  bedrooms: string;
  area: string;
  image: string;
};

type HomeMedia = {
  ogImage: string;
  secondSliderImages: string[];
  thirdBgImage: string;
  thirdAuthorUrl: string;
  fourthParallaxImage: string;
  fifthLandmarkImages: string[];
  sixthSlides: HomeSlideSpec[];
  seventhBgImages: string[];
  eighthTerraceImage: string;
  eighthBalconyImage: string;
  eighthSliderImages: string[];
  architectureSplitImage: string;
  tenthBgImage: string;
};

export type HomeContent = {
  copy: Record<string, string>;
  media: HomeMedia;
};

export type RawWpHomeResponse = {
  copy?: {
    vi?: Record<string, string>;
    en?: Record<string, string>;
    zh?: Record<string, string>;
  };
  media?: {
    og_image?: string;
    second_slider_images?: string[];
    third_bg_image?: string;
    third_author_url?: string;
    fourth_parallax_image?: string;
    fifth_landmark_images?: string[];
    sixth_slides?: {
      bedrooms?: string;
      area?: string;
      image?: string;
    }[];
    seventh_bg_images?: string[];
    eighth_terrace_image?: string;
    eighth_balcony_image?: string;
    eighth_slider_images?: string[];
    architecture_split_image?: string;
    tenth_bg_image?: string;
  };
};

const DEFAULT_HOME_MEDIA: HomeMedia = {
  ogImage:
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2070&auto=format&fit=crop',
  secondSliderImages: [
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
  ],
  thirdBgImage:
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1920',
  thirdAuthorUrl: 'https://www.aedas.com',
  fourthParallaxImage:
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
  fifthLandmarkImages: [
    '/landmarks/my-khe-beach.jpg',
    '/landmarks/cau-vang-bana.jpg',
    '/landmarks/ngu-hanh-son.jpg',
  ],
  sixthSlides: [
    {
      bedrooms: '3',
      area: '178 — 202 M²',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
    },
    {
      bedrooms: '2-3',
      area: '124 — 243 M²',
      image:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop',
    },
    {
      bedrooms: '4',
      area: '250 — 300 M²',
      image:
        'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?q=80&w=1200&auto=format&fit=crop',
    },
  ],
  seventhBgImages: [
    'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1519643381401-22c77e60520e?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1920',
  ],
  eighthTerraceImage:
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
  eighthBalconyImage:
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
  eighthSliderImages: [
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1920',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
  ],
  architectureSplitImage:
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1920',
  tenthBgImage:
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1920',
};

export const DEFAULT_HOME_CONTENT: HomeContent = {
  copy: {},
  media: DEFAULT_HOME_MEDIA,
};

function cleanUrlArray(input: string[] | undefined, fallback: string[]): string[] {
  if (!Array.isArray(input) || input.length === 0) {
    return fallback;
  }
  const filtered = input.map((u) => u.trim()).filter(Boolean);
  return filtered.length > 0 ? filtered : fallback;
}

function nonEmpty(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

function mapSixthSlides(rawMedia: RawWpHomeResponse['media']): HomeSlideSpec[] {
  const sourceSlides = rawMedia?.sixth_slides;
  if (!Array.isArray(sourceSlides) || sourceSlides.length === 0) {
    return DEFAULT_HOME_MEDIA.sixthSlides;
  }

  return DEFAULT_HOME_MEDIA.sixthSlides.map((fb, idx) => {
    const src = sourceSlides[idx];
    return {
      bedrooms: nonEmpty(src?.bedrooms, fb.bedrooms),
      area: nonEmpty(src?.area, fb.area),
      image: nonEmpty(src?.image, fb.image),
    };
  });
}

function mapHomeMedia(m: RawWpHomeResponse['media']): HomeMedia {
  return {
    ogImage: nonEmpty(m?.og_image, DEFAULT_HOME_MEDIA.ogImage),
    secondSliderImages: cleanUrlArray(
      m?.second_slider_images,
      DEFAULT_HOME_MEDIA.secondSliderImages,
    ),
    thirdBgImage: nonEmpty(m?.third_bg_image, DEFAULT_HOME_MEDIA.thirdBgImage),
    thirdAuthorUrl: nonEmpty(m?.third_author_url, DEFAULT_HOME_MEDIA.thirdAuthorUrl),
    fourthParallaxImage: nonEmpty(m?.fourth_parallax_image, DEFAULT_HOME_MEDIA.fourthParallaxImage),
    fifthLandmarkImages: cleanUrlArray(
      m?.fifth_landmark_images,
      DEFAULT_HOME_MEDIA.fifthLandmarkImages,
    ),
    sixthSlides: mapSixthSlides(m),
    seventhBgImages: cleanUrlArray(m?.seventh_bg_images, DEFAULT_HOME_MEDIA.seventhBgImages),
    eighthTerraceImage: nonEmpty(m?.eighth_terrace_image, DEFAULT_HOME_MEDIA.eighthTerraceImage),
    eighthBalconyImage: nonEmpty(m?.eighth_balcony_image, DEFAULT_HOME_MEDIA.eighthBalconyImage),
    eighthSliderImages: cleanUrlArray(
      m?.eighth_slider_images,
      DEFAULT_HOME_MEDIA.eighthSliderImages,
    ),
    architectureSplitImage: nonEmpty(
      m?.architecture_split_image,
      DEFAULT_HOME_MEDIA.architectureSplitImage,
    ),
    tenthBgImage: nonEmpty(m?.tenth_bg_image, DEFAULT_HOME_MEDIA.tenthBgImage),
  };
}

export function mapHomeResponse(remote: RawWpHomeResponse | null, locale: string): HomeContent {
  if (!remote) {
    return DEFAULT_HOME_CONTENT;
  }

  const localeKey = locale === 'en' || locale === 'zh' ? locale : 'vi';
  const rawCopy = remote.copy?.[localeKey] ?? {};
  const copy: Record<string, string> = {};

  for (const [k, v] of Object.entries(rawCopy)) {
    if (typeof v === 'string' && v.trim() !== '') {
      copy[k] = v;
    }
  }

  return {
    copy,
    media: mapHomeMedia(remote.media),
  };
}
