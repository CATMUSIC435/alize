import { describe, expect, it } from 'vitest';
import {
  APARTMENTS_DATA,
  formatApartmentFloor,
  getLocalizedApartments,
  sanitizeWpApartments,
} from './apartments';

describe('apartments data', () => {
  describe(getLocalizedApartments, () => {
    it('returns Vietnamese descriptions for vi locale', () => {
      const items = getLocalizedApartments('vi');
      expect(items).toHaveLength(5);
      expect(items[0]?.description).toContain('Mỹ Khê');
    });

    it('returns English descriptions for en locale', () => {
      const items = getLocalizedApartments('en');
      expect(items[0]?.description).toContain('My Khe Beach');
    });

    it('returns Chinese descriptions for zh locale', () => {
      const items = getLocalizedApartments('zh');
      expect(items[0]?.description).toContain('美溪海滩');
    });
  });

  describe(sanitizeWpApartments, () => {
    it('replaces legacy low-rise WordPress seeds with high-rise Tower A records', () => {
      const staleRemote = [
        {
          id: '011',
          typology: 'GROUND_FLOOR_BASEMENT',
          completion: '4Q 2026',
          image: 'https://example.com/old-011.jpg',
          number: '011',
          block: 'B1',
          floor: '0',
          bedrooms: 3,
          area: 132,
          terrace: 29,
          wpLink: 'https://cms.example.com/apartment/011',
        },
        {
          id: '031',
          typology: 'FIRST_FLOOR',
          completion: '4Q 2026',
          image: 'https://example.com/old-031.jpg',
          number: '031',
          block: 'B3',
          floor: '1',
          bedrooms: 2,
          area: 98,
          wpLink: 'https://cms.example.com/apartment/031',
        },
      ];

      const result = sanitizeWpApartments(staleRemote, 'vi');
      expect(result[0]).toMatchObject({
        number: '1201',
        block: 'Tower A',
        floor: '12',
        wpLink: 'https://cms.example.com/apartment/011',
      });
      expect(result[1]).toMatchObject({
        number: '2205',
        block: 'Tower A',
        floor: '22',
        terrace: 18,
      });
    });

    it('preserves updated high-rise WordPress records unchanged', () => {
      const [base] = APARTMENTS_DATA;
      if (!base) {
        throw new Error('Expected at least one apartment in APARTMENTS_DATA');
      }

      const customRemote = [
        {
          ...base,
          number: '2501',
          block: 'Tower A',
          floor: '25',
          area: 150,
          terrace: 26,
        },
      ];

      const result = sanitizeWpApartments(customRemote, 'en');
      expect(result[0]).toMatchObject({
        number: '2501',
        floor: '25',
        area: 150,
      });
    });
  });

  describe(formatApartmentFloor, () => {
    const labels = {
      formatNumberedFloor: (f: string) => `TẦNG ${f}`,
      penthouseLabel: 'TẦNG PENTHOUSE',
      groundLabel: 'TẦNG TRỆT',
    };

    it('formats numeric floors with prefix', () => {
      expect(formatApartmentFloor({ floor: '12', ...labels })).toBe('TẦNG 12');
    });

    it('formats PH as penthouse level', () => {
      expect(formatApartmentFloor({ floor: 'PH', ...labels })).toBe('TẦNG PENTHOUSE');
    });

    it('formats floor 0 as ground level', () => {
      expect(formatApartmentFloor({ floor: '0', ...labels })).toBe('TẦNG TRỆT');
    });
  });
});
