import { describe, expect, it } from 'vitest';
import { readCountry } from './extract-marriage-laws.mjs';
import {
  markUnconfirmedStarts,
  readCannabis,
  readMarriage,
  readMedicalCannabis,
} from './legal-statuses.mjs';

const YEARS = ['2012', '2013', '2014'];
const MAP_CODES = new Set(['BMU', 'BRA', 'NCL', 'URY']);
const BRAZIL = { iso3: 'BRA', status_2000_2025: 'PLL' };

function createLaw(law, year, share, implemented) {
  return { law, year, share, implemented };
}

function readStatuses(iso3, laws) {
  const row = readCountry({ iso3, country: iso3, laws });
  return row.at(-2);
}

describe('readMarriage', () => {
  it('turns the letters of the countries and the rows of the territories into positions', () => {
    const territories = [
      { iso3: 'BMU', category: 'legal', first_year: '2013', last_year: '2013' },
      { iso3: 'BMU', category: 'unions', first_year: '2014', last_year: '' },
      { iso3: 'NCL', category: 'legal', first_year: '2013', last_year: '' },
    ];
    expect(readMarriage([BRAZIL], territories, YEARS, MAP_CODES)).toEqual({
      BMU: [3, 0, 2],
      BRA: [1, 0, 0],
      NCL: [null, 0, 0],
    });
  });

  it('rejects a place off the map, an unknown letter and a row with other years', () => {
    const read = (row) => () => readMarriage([{ ...BRAZIL, ...row }], [], YEARS, MAP_CODES);
    expect(read({ iso3: 'XYZ' })).toThrow('"XYZ" is not on the map');
    expect(read({ status_2000_2025: 'PXL' })).toThrow('unknown status');
    expect(read({ status_2000_2025: 'PL' })).toThrow('2 years for BRA');
  });
});

describe('readCannabis', () => {
  const uruguay = { iso3: 'URY', category: 'legal', first_year: '2014', last_year: '' };

  it('gives every country without a row "not legal"', () => {
    const values = readCannabis([uruguay], YEARS, MAP_CODES);
    expect(values.URY).toEqual([4, 4, 0]);
    expect(values.BRA).toEqual([4, 4, 4]);
    expect(Object.keys(values)).toEqual(['BMU', 'BRA', 'NCL', 'URY']);
  });

  it('rejects a bad status or year', () => {
    const read = (row) => () => readCannabis([{ ...uruguay, ...row }], YEARS, MAP_CODES);
    expect(read({ category: 'unions' })).toThrow('unknown status "unions"');
    expect(read({ first_year: '1999' })).toThrow('bad first year "1999"');
    expect(read({ last_year: '2013' })).toThrow('bad last year "2013"');
  });
});

describe('readMedicalCannabis', () => {
  const uruguay = { iso3: 'URY', category: 'prescription', first_year: '2013', last_year: '' };

  it('tells a place without data from one without a programme', () => {
    expect(readMedicalCannabis([uruguay], [{ iso3: 'BMU' }], YEARS, MAP_CODES)).toEqual({
      BMU: [null, null, null],
      BRA: [3, 3, 3],
      NCL: [3, 3, 3],
      URY: [3, 0, 0],
    });
  });

  it('rejects a place off the map or in both tables', () => {
    const read = (iso3) => () => readMedicalCannabis([uruguay], [{ iso3 }], YEARS, MAP_CODES);
    expect(read('XYZ')).toThrow('"XYZ" is not on the map');
    expect(read('URY')).toThrow('URY is in both tables');
  });
});

describe('markUnconfirmedStarts', () => {
  const mark = (confirmed) =>
    markUnconfirmedStarts(
      'test',
      [{ iso3: 'BRA', first_year: '2013', first_year_confirmed: confirmed }],
      YEARS,
    );

  it('marks the first year of a row that is not confirmed', () => {
    expect(mark('no')).toEqual({ BRA: '010' });
    expect(mark('yes')).toEqual({});
    expect(() => mark('')).toThrow('bad "" for BRA');
  });
});

describe('readCountry', () => {
  it('counts a law from the year it took effect', () => {
    const laws = [2023, 2024, 2025].map((year) => createLaw('Marriage Equality', year, 1, 2025));
    expect(readStatuses('THA', laws)).toBe(`${'N'.repeat(25)}L`);
  });

  it('puts unions before marriage and never beside it', () => {
    const laws = [
      ...[2005, 2006, 2007].map((year) => createLaw('Civil Unions', year, 1, 2005)),
      createLaw('Marriage Equality', 2007, 1, 2007),
    ];
    expect(readStatuses('AAA', laws)).toBe(`${'N'.repeat(5)}UU${'L'.repeat(19)}`);
  });

  it('counts marriage in some regions as parts and unions in some regions as not legal', () => {
    const laws = [
      createLaw('Civil Unions', 2004, 0.2, null),
      createLaw('Marriage Equality', 2010, 0.1, null),
      createLaw('Marriage Equality', 2011, 0.4, null),
      createLaw('Marriage Equality', 2012, 1, 2012),
    ];
    expect(readStatuses('AAA', laws)).toBe(`${'N'.repeat(10)}PP${'L'.repeat(14)}`);
  });
});
