import { describe, expect, it } from 'vitest';
import { fillNonProducers, readColumn } from './our-world-in-data.mjs';

const ESTIMATES = 'median_age__sex_all__age_all__variant_estimates';
const HEADER = `entity,code,year,${ESTIMATES},median_age__sex_all__age_all__variant_medium__projected`;
const CHART = { code: 'median-age', column: ESTIMATES };
const YEARS = ['2022', '2023', '2024'];
const MAP_CODES = new Set(['BRA', 'XKX']);

function read(...lines) {
  return readColumn(CHART, [HEADER, ...lines].join('\n'), YEARS, MAP_CODES);
}

describe('readColumn', () => {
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

  it('keeps an explicit zero', () => {
    const values = read('Brazil,BRA,2023,0,', 'World,OWID_WRL,2023,30.364,');
    expect(values.BRA).toEqual([null, 0, null]);
  });

  it('rejects a file without the column or without the world', () => {
    expect(() =>
      readColumn(CHART, 'entity,code,year\nBrazil,BRA,2023', YEARS, MAP_CODES),
    ).toThrow(`median-age: malformed response, no column "${ESTIMATES}"`);
    expect(() => read('Brazil,BRA,2023,33.942,')).toThrow('no world aggregate');
  });

  it('rejects a figure that is not an amount', () => {
    expect(() => read('Brazil,BRA,2023,n/a,')).toThrow('bad value "n/a"');
    expect(() => read('Brazil,BRA,2023,-1,')).toThrow('bad value "-1"');
  });

  it('keeps a figure below zero only for a chart that allows it', () => {
    const text = [HEADER, 'Brazil,BRA,2023,-2.5,', 'World,OWID_WRL,2023,15,'].join('\n');
    const values = readColumn({ ...CHART, allowsNegative: true }, text, YEARS, MAP_CODES);
    expect(values.BRA).toEqual([null, -2.5, null]);
    expect(() =>
      readColumn({ ...CHART, allowsNegative: true }, text.replace('-2.5', 'n/a'), YEARS, MAP_CODES),
    ).toThrow('bad value "n/a"');
  });
});

describe('fillNonProducers', () => {
  const WHEAT = { BRA: [5, 6, 7], ISL: [null, 1, null], WLD: [50, 60, 70] };
  const COFFEE = { BRA: [3, null, 4], WLD: [30, 40, 50] };
  const [wheat, coffee] = fillNonProducers([WHEAT, COFFEE], YEARS);

  it('gives a zero to a country without the crop, in the years another series covers it', () => {
    expect(coffee.ISL).toEqual([null, 0, null]);
  });

  it('leaves the gaps of a producer without data', () => {
    expect(coffee.BRA).toEqual([3, null, 4]);
    expect(wheat).toEqual(WHEAT);
  });

  it('keeps the countries in order', () => {
    expect(Object.keys(coffee)).toEqual(['BRA', 'ISL', 'WLD']);
  });
});
