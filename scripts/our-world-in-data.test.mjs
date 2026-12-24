import { describe, expect, it } from 'vitest';
import { readEstimates } from './our-world-in-data.mjs';

const HEADER =
  'entity,code,year,median_age__sex_all__age_all__variant_estimates,median_age__sex_all__age_all__variant_medium__projected';
const YEARS = ['2022', '2023', '2024'];
const MAP_CODES = new Set(['BRA', 'XKX']);

function read(...lines) {
  return readEstimates([HEADER, ...lines].join('\n'), YEARS, MAP_CODES);
}

describe('readEstimates', () => {
  it('keeps the estimates of the map countries and the world, never the projections', () => {
    const values = read(
      'Africa (UN),,2023,19.2,',
      'Brazil,BRA,1950,18.1,',
      'Brazil,BRA,2022,33.5,',
      'Brazil,BRA,2023,33.942,',
      'Brazil,BRA,2024,,34.4',
      'Kosovo,OWID_KOS,2023,31.43,',
      '"Bonaire, Sint Eustatius and Saba",BES,2023,40,',
      'World,OWID_WRL,2023,30.364,',
    );
    expect(values).toEqual({
      BRA: [33.5, 33.942, null],
      WLD: [null, 30.364, null],
      XKX: [null, 31.43, null],
    });
  });

  it('rejects a file without the estimates or without the world', () => {
    expect(() => readEstimates('entity,code,year\nBrazil,BRA,2023', YEARS, MAP_CODES)).toThrow(
      'no estimates column',
    );
    expect(() => read('Brazil,BRA,2023,33.942,')).toThrow('no world aggregate');
  });
});
