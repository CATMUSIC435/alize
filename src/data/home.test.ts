import { describe, expect, it } from 'vitest';
import { DEFAULT_HOME_CONTENT, mapHomeResponse } from './home';

describe(mapHomeResponse, () => {
  describe('brand normalization', () => {
    it('normalizes uppercase AEDAS and unaccented Alize in remote copy', () => {
      const result = mapHomeResponse(
        {
          copy: {
            vi: {
              architect_design_val: 'AEDAS',
              era_residence: 'ALIZE RESIDENCE.',
              from_rooftop_terraces: 'TỪ ALIZE',
              concept_desc: 'Thiết kế bởi AEDAS cho Alize Residence.',
            },
          },
        },
        'vi',
      );

      expect(result.copy).toStrictEqual({
        architect_design_val: 'Aedas',
        era_residence: 'ALIZÉ RESIDENCE.',
        from_rooftop_terraces: 'TỪ ALIZÉ',
        concept_desc: 'Thiết kế bởi Aedas cho Alizé Residence.',
      });
    });

    it('strips duplicate trailing ownership suffix from the_coast_wanted heading', () => {
      const result = mapHomeResponse(
        {
          copy: {
            vi: {
              the_coast_wanted: 'ỐC ĐẢO TRONG MƠ CỦA BẠN',
              yours: 'của bạn',
            },
          },
        },
        'vi',
      );

      expect(result.copy).toStrictEqual({
        the_coast_wanted: 'ỐC ĐẢO TRONG MƠ',
        yours: 'của bạn',
      });
    });
  });

  describe('legacy template filtering', () => {
    it('drops stale Chinese villa copy so updated locale fallbacks apply', () => {
      const result = mapHomeResponse(
        {
          copy: {
            zh: {
              slide_1_title: '底层公寓',
              slide_1_desc: '私人地下室、直接通往户外的通道以及专属的下层空间。',
              private_jacuzzi: '• 私人按摩浴缸',
              ev_charging: '• 电动汽车充电桩',
              photovoltaic: '• 太阳能光伏板',
              gated_community: '封闭式社区',
              hero_tagline: '风之“私享”艺术',
            },
          },
        },
        'zh',
      );

      expect(result.copy).toStrictEqual({
        hero_tagline: '风之“私享”艺术',
      });
    });

    it('replaces legacy villa stock images with high-rise defaults while keeping custom URLs', () => {
      const customUrl = 'https://cdn.example.com/alize-tower-penthouse.webp';
      const result = mapHomeResponse(
        {
          media: {
            og_image:
              'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2070&auto=format&fit=crop',
            tenth_bg_image:
              'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1920',
            sixth_slides: [
              {
                bedrooms: '3',
                area: '178 — 202 M²',
                image:
                  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
              },
              {
                bedrooms: '2-3',
                area: '124 — 243 M²',
                image: customUrl,
              },
            ],
          },
        },
        'vi',
      );

      expect(result.media.ogImage).toBe(DEFAULT_HOME_CONTENT.media.ogImage);
      expect(result.media.tenthBgImage).toBe(DEFAULT_HOME_CONTENT.media.tenthBgImage);
      expect(result.media.sixthSlides[0]).toStrictEqual(DEFAULT_HOME_CONTENT.media.sixthSlides[0]);
      expect(result.media.sixthSlides[1]).toStrictEqual({
        bedrooms: '2-3',
        area: '124 — 244 M²',
        image: customUrl,
      });
    });
  });
});
