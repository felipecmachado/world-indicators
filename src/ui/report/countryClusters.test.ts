import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../../data/types';
import { getMessages } from '../../i18n/messages';
import {
  createPlaceReader,
  findIndicator,
  PLACE_INDICATORS,
  type ChangeWindow,
  type Indicator,
  type IndicatorId,
  type PlaceId,
  type PlaceReport,
  type PlaceReports,
  type SeriesByCode,
} from '../../indicators';
import { parseSeries } from '../../indicators/parseSeries';
import { buildCountryClusters, type CountryCluster } from './countryClusters';

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const countries = readData<WorldTopology>('world.topo.json').objects.countries.geometries.map(
  ({ properties }) => properties as Country,
);
const countriesByCode = new Map(countries.map((country) => [country.iso3, country]));
const allSeries: SeriesByCode = new Map(
  PLACE_INDICATORS.flatMap(({ seriesCode }) => {
    const series = parseSeries(readData(`indicators/${seriesCode}.json`));
    return series ? [[seriesCode, series] as const] : [];
  }),
);
const reports = createPlaceReader(countries)(allSeries) as PlaceReports;
const english = getMessages('en');

function build(
  id: IndicatorId,
  placeId: PlaceId,
  windowYears: ChangeWindow | null,
): CountryCluster[] {
  const indicator = findIndicator(id) as Indicator;
  const report = reports.getReport({ indicator, placeId, windowYears, chosenYear: null });
  return buildCountryClusters(english, report as PlaceReport, countriesByCode);
}

function count(clusters: readonly CountryCluster[]): [string, number][] {
  return clusters.map(({ label, squares }) => [label, squares.length]);
}

describe('buildCountryClusters', () => {
  it('groups by verdict when “when” is a change, with the change of each country', () => {
    const clusters = build('unemployment', 'g20', 3);
    expect(count(clusters)).toEqual([
      ['Getting better', 8],
      ['Better, but slower', 1],
      ['About the same', 3],
      ['Getting worse', 7],
    ]);
    expect(clusters[0].squares[0]).toMatchObject({ id: 'BRA', name: 'Brazil', value: '−3.4' });
  });

  it('groups by the bands of the legend when “when” is a figure', () => {
    const clusters = build('unemployment', 'g7', null);
    expect(clusters.every(({ verdict, color }) => verdict === null && color !== undefined)).toBe(true);
    expect(count(clusters)).toEqual([
      ['below 3', 1],
      ['3 to 5', 3],
      ['5 to 8', 3],
    ]);
    expect(clusters[0].squares[0]).toMatchObject({ id: 'JPN', value: '2.5%' });
  });

  it('groups by status, in the order of the names', () => {
    const [legal] = build('same-sex-marriage', 'g7', null);
    expect(legal.label).toBe('Legal');
    expect(legal.squares.map(({ name }) => name)).toEqual([
      'Canada',
      'France',
      'Germany',
      'United Kingdom',
      'United States of America',
    ]);
  });

  it('marks the estimates', () => {
    const squares = build('unemployment', 'g20', null).flatMap((cluster) => cluster.squares);
    expect(squares.find(({ id }) => id === 'CHN')?.value).toBe('4.7% est.');
  });
});
