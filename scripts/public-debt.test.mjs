import { describe, expect, it } from 'vitest';
import { readPublicDebt } from './public-debt.mjs';

const TABLE = {
  code: 'DP.DOD.DECT.CR.CG.CD',
  countriesThatCannotBeReal: ['MKD'],
  yearsThatCannotBeReal: new Map([['KOR', ['2024']]]),
};
const YEARS = ['2023', '2024', '2025'];
const MAP_CODES = new Set(['BRA', 'KOR', 'MKD', 'USA']);

function makeRow(countryiso3code, date, value, id = TABLE.code) {
  return { indicator: { id, value: 'Gross debt' }, countryiso3code, date, value };
}

function read(rows, meta = {}) {
  const head = { pages: 1, total: rows.length, sourceid: '20', lastupdated: '2026-11-13', ...meta };
  return readPublicDebt(TABLE, [head, rows], YEARS, MAP_CODES);
}

describe('readPublicDebt', () => {
  it('takes the fourth quarter as the figure of the year, in order of country', () => {
    const { name, updated, periods, values } = read([
      makeRow('USA', '2025Q4', 36e12),
      makeRow('USA', '2025Q3', 35e12),
      makeRow('USA', '2023Q4', 33e12),
      makeRow('BRA', '2024Q4', 1.5e12),
    ]);
    expect([name, updated, periods]).toEqual(['Gross debt', '2026-11-13', YEARS]);
    expect(Object.entries(values)).toEqual([
      ['BRA', [null, 1.5e12, null]],
      ['USA', [33e12, null, 36e12]],
    ]);
  });

  it('leaves a year without its fourth quarter empty', () => {
    const { values } = read([
      makeRow('BRA', '2024Q4', 1.5e12),
      makeRow('BRA', '2025Q4', null),
      makeRow('BRA', '2025Q3', 1.7e12),
      makeRow('USA', '2025Q3', 35e12),
    ]);
    expect(values).toEqual({ BRA: [null, 1.5e12, null] });
  });

  it('leaves out other areas, other years and the figures that cannot be real', () => {
    const { values } = read([
      makeRow('KOR', '2023Q4', 9e11),
      makeRow('KOR', '2024Q4', 8e8),
      makeRow('MKD', '2024Q4', 5e11),
      makeRow('USA', '2022Q4', 31e12),
      makeRow('ZZZ', '2024Q4', 1e9),
    ]);
    expect(values).toEqual({ KOR: [9e11, null, null] });
  });

  it('rejects another database, another series, a bad quarter and a second page', () => {
    const row = makeRow('USA', '2025Q4', 36e12);
    expect(() => read([row], { sourceid: '2' })).toThrow('another database');
    expect(() => read([makeRow('USA', '2025Q4', 1, 'NY.GDP.MKTP.CD')])).toThrow('another series');
    expect(() => read([makeRow('USA', '2025', 36e12)])).toThrow('unexpected quarter "2025"');
    expect(() => read([makeRow('USA', '2025Q4', '36')])).toThrow('non-numeric value');
    expect(() => read([row], { pages: 2 })).toThrow('expected a single page');
    expect(() => read([row], { total: 2 })).toThrow('1 rows of 2');
    expect(() => read([makeRow('ZZZ', '2025Q4', 1)])).toThrow('no countries');
  });
});
