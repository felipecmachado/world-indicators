import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { getMessages } from '../i18n/messages';
import { findIndicator, INDICATORS, POPULATION_SERIES_CODE } from './catalogue';
import { getBandColors } from './colors';
import { buildCountryView } from './countryView';
import { buildComparison } from './comparison';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { buildLedger } from './ledger';
import { createLevelLens, hasStatuses, isStatusIndicatorId } from './lens';
import { getCountryCodes } from './neighbours';
import { parseSeries } from './parseSeries';
import { createPlaceReader, type PlaceReport } from './placeReport';
import type { PlaceId } from './places';
import { countStatuses, findStatusSpan, listStatusChanges, listStatusRuns } from './statuses';
import type { Series, StatusIndicatorId } from './types';
import { describeCountry } from './wording';

const EN = getMessages('en');

function readData(file: string) {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

function readSeries(code: string): Series {
  return parseSeries(readData(`indicators/${code}.json`))!;
}

const topology: WorldTopology = readData('world.topo.json');
const countryCodes = getCountryCodes(topology);
const countries = topology.objects.countries.geometries.flatMap(({ properties }) =>
  properties && 'iso3' in properties ? [properties] : [],
);
const STATUS_INDICATORS = INDICATORS.filter(hasStatuses);
const seriesByCode = new Map(
  [POPULATION_SERIES_CODE, ...STATUS_INDICATORS.map(({ seriesCode }) => seriesCode)].map((code) => [
    code,
    readSeries(code),
  ]),
);
const places = createPlaceReader(countries)(seriesByCode)!;

function view(id: StatusIndicatorId, year: string | null = null): IndicatorView {
  const indicator = findIndicator(id)!;
  return buildIndicatorView(createLevelLens(indicator), readSeries(id), countryCodes, year);
}

function report(id: StatusIndicatorId, placeId: PlaceId, year: string | null = null): PlaceReport {
  const indicator = findIndicator(id)!;
  return places.getReport({ indicator, placeId, windowYears: 10, chosenYear: year })!;
}

function readStatuses(id: StatusIndicatorId, iso3: string): string[] {
  return listStatusRuns(findIndicator(id)!, readSeries(id), iso3).map(
    ({ status, from, to }) => `${status} ${from}-${to}`,
  );
}

function describeSheet(id: StatusIndicatorId, iso3: string, year: string | null = null) {
  const shown = view(id, year);
  const source = { allSeries: seriesByCode, spans: new Map() };
  return buildCountryView(EN, shown, iso3, new Map([[iso3, ['ARG']]]), source);
}

describe('an indicator of statuses', () => {
  it.each(STATUS_INDICATORS)('has a colour for every status of $id and no good direction', (indicator) => {
    const { id, statuses, scale, change } = indicator;
    expect(isStatusIndicatorId(id)).toBe(true);
    expect(getBandColors(scale)).toHaveLength(statuses!.length);
    expect(change.goodDirection).toBeNull();
    expect(new Set(statuses).size).toBe(statuses!.length);
  });

  it.each(STATUS_INDICATORS)('has a known status in every value of $id', ({ seriesCode, statuses }) => {
    const known = new Set([null, ...statuses!.map((_, position) => position)]);
    const { values, periods } = readSeries(seriesCode);
    expect(periods).toHaveLength(26);
    expect(Object.values(values).flat().filter((value) => !known.has(value))).toEqual([]);
  });

  it.each<[StatusIndicatorId, string, number[], number]>([
    ['same-sex-marriage', '2025', [60, 0, 13, 160], 6],
    ['same-sex-marriage', '2010', [10, 2, 17, 198], 12],
    ['cannabis', '2025', [10, 3, 2, 2, 222], 0],
    ['cannabis', '2010', [0, 0, 0, 1, 238], 0],
    ['medical-cannabis', '2025', [49, 1, 10, 169], 10],
    ['medical-cannabis', '2000', [0, 1, 0, 228], 10],
  ])('counts the countries of %s in %s by status', (id, year, counts, withoutData) => {
    const shown = view(id, year);
    const positions = [...shown.measurements.values()].map(({ value }) => value);
    expect(countStatuses(shown.lens.indicator, positions).map(({ count }) => count)).toEqual(counts);
    expect(shown.bands.map(({ countryCount }) => countryCount)).toEqual(counts);
    expect(shown.withoutData).toBe(withoutData);
  });
});

describe('the history of a country', () => {
  it.each<[StatusIndicatorId, string, string[]]>([
    ['same-sex-marriage', 'NLD', ['unions 2000-2000', 'legal 2001-2025']],
    ['same-sex-marriage', 'THA', ['not-legal 2000-2024', 'legal 2025-2025']],
    ['same-sex-marriage', 'LIE', ['not-legal 2000-2010', 'unions 2011-2024', 'legal 2025-2025']],
    ['same-sex-marriage', 'BRA', ['not-legal 2000-2010', 'parts 2011-2012', 'legal 2013-2025']],
    ['same-sex-marriage', 'BMU', ['not-legal 2000-2016', 'legal 2017-2021', 'unions 2022-2025']],
    ['same-sex-marriage', 'NCL', ['null 2000-2012', 'legal 2013-2025']],
    ['cannabis', 'THA', ['not-legal 2000-2021', 'legal 2022-2024', 'not-legal 2025-2025']],
    ['cannabis', 'NLD', ['tolerated 2000-2025']],
    ['cannabis', 'CZE', ['not-legal 2000-2025']],
    ['medical-cannabis', 'BRA', ['no-programme 2000-2014', 'prescription 2015-2025']],
    ['medical-cannabis', 'USA', ['parts 2000-2025']],
    ['medical-cannabis', 'IND', ['null 2000-2025']],
  ])('has the statuses of %s in %s', (id, iso3, runs) => {
    expect(readStatuses(id, iso3)).toEqual(runs);
  });

  it('has 38 countries of the dataset where marriage is legal in 2025', () => {
    const extract = readFileSync('scripts/legal-status/same-sex-marriage.csv', 'utf8');
    const codes = extract.trim().split('\n').slice(1).map((line) => line.slice(0, 3));
    const { measurements } = view('same-sex-marriage');
    expect(codes).toHaveLength(195);
    expect(codes.filter((iso3) => measurements.get(iso3)?.value === 0)).toHaveLength(38);
  });

  it('knows when a status is older than the data', () => {
    const cannabis = findIndicator('cannabis')!;
    const series = readSeries('cannabis');
    expect(findStatusSpan(cannabis, series, 'NLD', '2025')).toMatchObject({ startsEarlier: true });
    expect(findStatusSpan(cannabis, series, 'DEU', '2025')).toMatchObject({
      from: '2024',
      startsEarlier: false,
    });
  });
});

describe('the words of a status', () => {
  it('gives the sheet the status, its first year and how many share it', () => {
    const brazil = describeSheet('same-sex-marriage', 'BRA');
    expect(brazil.headline).toMatchObject({ text: 'Legal', caption: 'since 2013' });
    expect(brazil.rank).toBeNull();
    expect(describeCountry(EN, view('same-sex-marriage'), brazil, 'Brazil')).toBe(
      'One of 60 countries and territories with this status in 2025.',
    );
    expect(describeSheet('same-sex-marriage', 'BRA', '2012').headline).toMatchObject({
      text: 'Legal in parts of the country',
      caption: 'since 2011',
    });
    expect(describeSheet('cannabis', 'BRA').headline).toMatchObject({
      text: 'Not legal',
      caption: 'since 2000 or earlier',
    });
  });

  it('never gives a start year that is not confirmed', () => {
    expect(describeSheet('medical-cannabis', 'AUT').headline).toMatchObject({
      text: 'Specific products only',
      caption: 'start year not confirmed',
    });
    const entries = buildLedger(EN, view('medical-cannabis'));
    const sinceOf = (iso3: string) => entries.find((entry) => entry.iso3 === iso3)!.since;
    expect(['AUT', 'CRI', 'BRA', 'USA'].map(sinceOf)).toEqual([
      'Not confirmed',
      'Not confirmed',
      '2015',
      '2000 or earlier',
    ]);
  });

  it('gives no start year where no programme was found', () => {
    expect(describeSheet('medical-cannabis', 'KEN').headline).toMatchObject({
      text: 'No programme found',
      caption: '',
    });
  });

  it('lists the most permissive status first in the ledger, without ranks', () => {
    const entries = buildLedger(EN, view('cannabis'));
    expect(entries).toHaveLength(239);
    expect(entries.every(({ rank }) => rank === null)).toBe(true);
    expect(entries.slice(0, 10).every(({ text }) => text === 'Legal')).toBe(true);
    expect(entries.find(({ iso3 }) => iso3 === 'NLD')).toMatchObject({
      text: 'Tolerated or in trials',
      since: '2000 or earlier',
    });
  });

  it('compares statuses and never their change', () => {
    const rows = buildComparison(EN, {
      view: view('same-sex-marriage'),
      codes: ['BRA', 'BMU'],
      changeWindow: 10,
      countryCodes,
      source: { allSeries: seriesByCode, spans: new Map() },
    });
    expect(rows[0].cells.map(({ text }) => text)).toEqual([
      'Legal since 2013',
      'Civil unions only since 2022',
    ]);
    expect(rows.map(({ id }) => id)).not.toContain('change');
  });
});

describe('the figure of a group', () => {
  it.each<[StatusIndicatorId, number, number]>([
    ['same-sex-marriage', 11.45, 17.56],
    ['cannabis', 0.05, 1.61],
  ])('is the share of the people of the World who live where %s is legal', (id, before, now) => {
    const world = report(id, 'world');
    expect(world).toMatchObject({ method: 'status-share', gap: null, verdict: 'rising' });
    expect(world.figure).toMatchObject({ period: '2025' });
    expect(world.figure!.value).toBeCloseTo(now, 1);
    expect(world.history.find(({ period }) => period === '2015')!.value).toBeCloseTo(before, 1);
    expect(world.change!.value).toBeCloseTo(now - before, 1);
  });

  it('is missing for the World when the countries with a status hold too few people', () => {
    const { figure, gap, coverage } = report('medical-cannabis', 'world');
    expect(figure).toBeNull();
    expect(gap).not.toBeNull();
    expect(coverage.share).toBeLessThan(0.85);
    expect(report('medical-cannabis', 'eu').figure).not.toBeNull();
  });

  it('adds nothing for a country where it is legal only in parts', () => {
    const { figure, rows } = report('cannabis', 'g7');
    const people = seriesByCode.get(POPULATION_SERIES_CODE)!;
    const count = (iso3: string) => people.values[iso3][people.periods.indexOf('2025')]!;
    const total = rows.reduce((sum, { iso3 }) => sum + count(iso3), 0);
    expect(figure!.value).toBeCloseTo(((count('CAN') + count('DEU')) / total) * 100, 6);
  });

  it('counts the countries without a population among the members, not in the share', () => {
    const { members, coverage, rows } = report('same-sex-marriage', 'world');
    expect(members).toMatchObject({ year: '2025', of: 239, missing: 6 });
    expect(coverage.of).toBe(215);
    expect(rows.map(({ iso3 }) => iso3)).toContain('TWN');
    expect(report('same-sex-marriage', 'eu').members.of).toBe(27);
  });
});

describe('listStatusChanges', () => {
  it('lists the newest changes first and none from a year without data', () => {
    const marriage = findIndicator('same-sex-marriage')!;
    const changes = listStatusChanges(marriage, readSeries('same-sex-marriage'), countryCodes);
    const years = changes.map(({ period }) => period);
    expect(years).toEqual(years.toSorted().toReversed());
    expect(changes.filter(({ period }) => period === '2025').map(({ iso3 }) => iso3).sort()).toEqual([
      'LIE',
      'LTU',
      'THA',
    ]);
    expect(changes.some(({ iso3 }) => iso3 === 'NCL')).toBe(false);
  });

  it('stops at the chosen year', () => {
    const marriage = findIndicator('same-sex-marriage')!;
    const series = readSeries('same-sex-marriage');
    const years = listStatusChanges(marriage, series, countryCodes, '2015').map(
      ({ period }) => period,
    );
    expect(years[0]).toBe('2015');
    expect(years.every((year) => year <= '2015')).toBe(true);
  });

  it('leaves out a change whose year is not confirmed', () => {
    const medical = findIndicator('medical-cannabis')!;
    const changes = listStatusChanges(medical, readSeries('medical-cannabis'), countryCodes);
    const codes = changes.map(({ iso3 }) => iso3);
    expect(codes).toContain('ESP');
    expect(codes).not.toContain('AUT');
    expect(codes).not.toContain('CRI');
  });
});
