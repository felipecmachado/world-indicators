import { describe, expect, it } from 'vitest';
import type { CountriesByCode } from '../../app/atlasData';
import type { Continent, Country } from '../../data/types';
import { getMessages } from '../../i18n/messages';
import type { LedgerEntry } from '../../indicators';
import { buildRows, filterRows, keepBands, keepMembers, RANK_SORT, sortRows, toggleSort, type LedgerSort } from './ledgerRows';

const EN = getMessages('en');

function makeCountry(iso3: string, name: string, continent: Continent): Country {
  return {
    iso3,
    name,
    nameLong: name,
    continent,
    mapColor: 1,
    labelX: 0,
    labelY: 0,
    labelRank: 1,
    popEst: 0,
  };
}

function makeEntry(iso3: string, rank: number | null, value: number): LedgerEntry {
  return {
    iso3,
    position: rank ?? 1,
    rank,
    value,
    text: `${value}`,
    period: '2025',
    from: null,
    to: null,
    worldShare: null,
    since: null,
    isEuroAreaFigure: false,
    isRepeat: false,
    group: rank === null ? 'estimate' : 'ranked',
  };
}

const COUNTRIES: CountriesByCode = new Map(
  [
    makeCountry('PER', 'Peru', 'South America'),
    makeCountry('ALB', 'Albania', 'Europe'),
    makeCountry('CHN', 'China', 'Asia'),
    makeCountry('MEX', 'México', 'North America'),
  ].map((country) => [country.iso3, country]),
);
const ENTRIES = [
  makeEntry('PER', 1, 2),
  makeEntry('MEX', 2, 3),
  makeEntry('ALB', 3, 8),
  makeEntry('CHN', null, 5),
  makeEntry('ZZZ', null, 5),
];
const ROWS = buildRows(EN, ENTRIES, COUNTRIES);

function sort(by: LedgerSort): string[] {
  return sortRows(ROWS, by, 'en-US').map(({ iso3 }) => iso3);
}

describe('sortRows', () => {
  it('orders the countries that share a rank by name', () => {
    const tied = buildRows(EN, [makeEntry('PER', 1, 2), makeEntry('ALB', 1, 2)], COUNTRIES);
    expect(sortRows(tied, RANK_SORT, 'en-US').map(({ iso3 }) => iso3)).toEqual(['ALB', 'PER']);
  });

  it('keeps the estimates after the ranked countries in every order', () => {
    expect(sort(RANK_SORT)).toEqual(['PER', 'MEX', 'ALB', 'CHN']);
    expect(sort({ key: 'measure', isDescending: true })).toEqual(['ALB', 'MEX', 'PER', 'CHN']);
    expect(sort({ key: 'country', isDescending: false })).toEqual(['ALB', 'MEX', 'PER', 'CHN']);
    expect(sort({ key: 'region', isDescending: true })).toEqual(['PER', 'MEX', 'ALB', 'CHN']);
  });
});

describe('toggleSort', () => {
  it('starts names upwards and figures downwards, then turns around', () => {
    expect(toggleSort(RANK_SORT, 'country')).toEqual({ key: 'country', isDescending: false });
    expect(toggleSort(RANK_SORT, 'measure')).toEqual({ key: 'measure', isDescending: true });
    expect(toggleSort(RANK_SORT, 'rank')).toEqual({ key: 'rank', isDescending: true });
  });
});

describe('filterRows', () => {
  it('filters by region and by name, and keeps the ranks', () => {
    const europe = filterRows('en', ROWS, { continent: 'Europe', query: '' });
    expect(europe.map(({ iso3, rank }) => [iso3, rank])).toEqual([['ALB', 3]]);
    const named = filterRows('en', ROWS, { continent: null, query: 'mexico' });
    expect(named.map(({ iso3 }) => iso3)).toEqual(['MEX']);
    expect(filterRows('en', ROWS, { continent: 'Europe', query: 'peru' })).toEqual([]);
  });
});

describe('keepBands', () => {
  it('lists the countries of the pressed bands with their world ranks', () => {
    const bands = new Map([
      ['PER', 0],
      ['MEX', 2],
      ['ALB', 3],
    ]);
    const getBandIndex = (iso3: string) => bands.get(iso3) ?? null;
    const kept = keepBands(ROWS, [2, 3], getBandIndex);
    expect(kept.map(({ iso3, rank }) => [iso3, rank])).toEqual([
      ['MEX', 2],
      ['ALB', 3],
    ]);
    expect(keepBands(ROWS, [], getBandIndex)).toBe(ROWS);
  });
});

describe('keepMembers', () => {
  it('lists the members of the group with their world ranks', () => {
    const members = keepMembers(ROWS, 'americas', ['PER', 'MEX', 'BRA']);
    expect(members.map(({ iso3, rank }) => [iso3, rank])).toEqual([
      ['PER', 1],
      ['MEX', 2],
    ]);
    expect(keepMembers(ROWS, null, [])).toBe(ROWS);
  });
});
