import { describe, expect, it } from 'vitest';
import { readRates, readRows, readUpdated } from './who.mjs';

const YEARS = ['2022', '2023'];
const MAP_CODES = new Set(['BRA', 'JPN']);
const COUNTRIES = { table: 'GHE_FULL', area: 'DIM_COUNTRY_CODE', filter: '' };
const AGES = [
  'Y0T1',
  'Y1T4',
  ...Array.from({ length: 16 }, (_, index) => `Y${index * 5 + 5}T${index * 5 + 9}`),
  'Y_GE85',
];

function makeRow(area, age, deaths, people = 100_000, year = 2023) {
  return {
    area,
    DIM_YEAR_CODE: year,
    DIM_AGEGROUP_CODE: age,
    VAL_DTHS_COUNT_NUMERIC: deaths,
    ATTR_POPULATION_NUMERIC: people,
  };
}

function listAges(area, deathsByAge = {}, deaths = 0) {
  return AGES.map((age) => makeRow(area, age, deathsByAge[age] ?? deaths));
}

function read(...rows) {
  return readRates([...listAges('WLD', {}, 100), ...rows], YEARS, MAP_CODES);
}

describe('readRates', () => {
  it('gives the same rate as the ages when every age has the same one', () => {
    expect(read(...listAges('BRA', {}, 50))).toEqual({ BRA: [null, 50], WLD: [null, 100] });
  });

  it('weighs an age by the standard population and not by the people of the country', () => {
    const rows = listAges('JPN', { Y_GE85: 1000 }).map((row) =>
      row.DIM_AGEGROUP_CODE === 'Y_GE85'
        ? { ...row, VAL_DTHS_COUNT_NUMERIC: 9000, ATTR_POPULATION_NUMERIC: 900_000 }
        : row,
    );
    expect(read(...rows).JPN[1]).toBeCloseTo((1.89 / 100) * 1000, 3);
  });

  it('ignores the total, the parts of the first year, other years and places off the map', () => {
    const values = read(
      ...listAges('BRA', {}, 50),
      makeRow('BRA', 'TOTAL', 9999),
      makeRow('BRA', 'D0T27', 9999),
      makeRow('BRA', 'Y5T9', 9999, 100_000, 1999),
      ...listAges('ZZZ', {}, 50),
    );
    expect(values).toEqual({ BRA: [null, 50], WLD: [null, 100] });
  });

  it('rejects a missing age, a repeated one, a bad count and a file without the World', () => {
    expect(() => read(...listAges('BRA').slice(1))).toThrow('no Y0T1 for BRA 2023');
    expect(() => read(...listAges('BRA'), makeRow('BRA', 'Y5T9', 1))).toThrow('two rows');
    expect(() => read(makeRow('BRA', 'Y5T9', null))).toThrow('bad count for BRA 2023 Y5T9');
    expect(() => readRates(listAges('BRA'), YEARS, MAP_CODES)).toThrow('no world figure');
  });
});

describe('readRows', () => {
  const pages = {
    next: { value: [{ DIM_COUNTRY_CODE: 'JPN' }] },
  };
  const readPages = (count) => async (url) =>
    pages[url] ?? {
      '@odata.count': count,
      '@odata.nextLink': 'next',
      value: [{ DIM_COUNTRY_CODE: 'BRA' }],
    };

  it('follows the pages and checks the count of rows', async () => {
    const rows = await readRows(COUNTRIES, readPages(2));
    expect(rows.map(({ area }) => area)).toEqual(['BRA', 'JPN']);
    await expect(readRows(COUNTRIES, readPages(3))).rejects.toThrow('2 rows of 3');
  });
});

describe('readUpdated', () => {
  it('takes the newest date of the rows', () => {
    const rows = [
      { Sys_CommitDateUtc: '2026-10-20T20:59:04+02:00' },
      { Sys_CommitDateUtc: '2026-09-21T16:52:29+02:00' },
    ];
    expect(readUpdated(rows)).toBe('2026-10-20');
    expect(() => readUpdated([{}])).toThrow('no date of the last update');
  });
});
