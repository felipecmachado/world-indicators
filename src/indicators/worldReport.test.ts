import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../data/types';
import { findIndicator } from './catalogue';
import { hasStatuses } from './lens';
import { parseSeries } from './parseSeries';
import { createPlaceReader, PLACE_INDICATORS, type PlaceReport, type PlaceReports } from './placeReport';
import { PLACE_IDS, type PlaceId } from './places';
import type { Indicator, IndicatorId } from './types';
import {
  buildPlaceLines,
  listCountryClusters,
  listLinePlaces,
  listMovers,
  PLACE_SETS,
  type CountryClusterId,
  type LineSet,
  type PlaceLines,
} from './worldReport';

function readData<T>(file: string): T {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

const topology: WorldTopology = readData('world.topo.json');
const countries = topology.objects.countries.geometries.map(
  ({ properties }) => properties as Country,
);
const allSeries = new Map(
  PLACE_INDICATORS.flatMap(({ seriesCode }) => {
    const series = parseSeries(readData(`indicators/${seriesCode}.json`));
    return series ? [[seriesCode, series] as const] : [];
  }),
);
const reports = createPlaceReader(countries)(allSeries) as PlaceReports;

function read(id: IndicatorId, placeId: PlaceId = 'world'): PlaceReport {
  const indicator = findIndicator(id) as Indicator;
  return reports.getReport({ indicator, placeId, windowYears: 10, chosenYear: null }) as PlaceReport;
}

function readLines(id: IndicatorId, lineSet: LineSet): PlaceLines {
  const placeReports = listLinePlaces(lineSet).map((placeId) => read(id, placeId));
  return buildPlaceLines(findIndicator(id) as Indicator, placeReports);
}

describe('PLACE_SETS', () => {
  it('has the thirteen places, each once', () => {
    expect(PLACE_SETS.flatMap(({ placeIds }) => placeIds)).toEqual(PLACE_IDS);
  });
});

describe('listCountryClusters', () => {
  it.each<[IndicatorId, Partial<Record<CountryClusterId, number>>]>([
    ['unemployment', { improving: 76, slowing: 13, steady: 52, worsening: 33 }],
    ['fertility', { rising: 7, steady: 20, falling: 188 }],
    ['inequality', { improving: 63, slowing: 5, steady: 26, worsening: 20 }],
    [
      'undernourishment',
      { improving: 41, slowing: 16, steady: 13, worsening: 43, belowFloor: 51 },
    ],
  ])('counts the countries of %s, in order', (id, counts) => {
    const clusters = listCountryClusters(read(id));
    expect(clusters.map((cluster) => [cluster.id, cluster.members.length])).toEqual(
      Object.entries(counts),
    );
  });

  it('gives a square to every country with a change to show, the largest change first', () => {
    for (const { id } of PLACE_INDICATORS.filter((indicator) => !hasStatuses(indicator))) {
      const report = read(id);
      const clusters = listCountryClusters(report);
      const { of, missing, noOutput } = report.members;
      const count = clusters.reduce((sum, { members }) => sum + members.length, 0);
      expect(count + missing + noOutput).toBe(of);
      for (const { members } of clusters) {
        const sizes = members.map(({ change }) => Math.abs(change?.value ?? 0));
        expect(sizes).toEqual(sizes.toSorted((a, b) => (a === b ? 0 : b - a)));
      }
    }
  });
});

describe('listMovers', () => {
  it('lists the five that moved most on each side', () => {
    const { up, down } = listMovers(read('unemployment'));
    expect(up.map(({ iso3 }) => iso3)).toEqual(['DJI', 'SWZ', 'ZAF', 'IRQ', 'BWA']);
    expect(down.map(({ iso3 }) => iso3)).toEqual(['BIH', 'GRC', 'MKD', 'ESP', 'HRV']);
  });

  it('leaves out countries that started producing, which have no percentage', () => {
    for (const { id } of PLACE_INDICATORS) {
      const { up, down } = listMovers(read(id));
      expect([...up, ...down].every(({ change }) => Number.isFinite(change?.value))).toBe(true);
    }
  });
});

describe('buildPlaceLines', () => {
  it('has the World first, then the places of the set', () => {
    const { lines, isIndexed } = readLines('unemployment', 'regions');
    expect(lines.map(({ placeId }) => placeId)).toEqual(listLinePlaces('regions'));
    expect(isIndexed).toBe(false);
    expect(readLines('unemployment', 'none').lines).toHaveLength(1);
  });

  it('names the places without enough data', () => {
    const { lines, missing } = readLines('poverty', 'regions');
    expect(missing).toEqual(['africa', 'oceania']);
    expect(lines).toHaveLength(4);
    expect(readLines('inequality', 'regions').lines).toEqual([]);
  });

  it('tells the places that are not averaged from those without enough data', () => {
    const { lines, missing, notAveraged } = readLines('temperature', 'regions');
    expect(lines.map(({ placeId }) => placeId)).toEqual(['world']);
    expect(notAveraged).toEqual(listLinePlaces('regions').slice(1));
    expect(missing).toEqual([]);
    expect(readLines('poverty', 'regions').notAveraged).toEqual([]);
  });

  it('draws totals as 2000 = 100, and none for a place with nothing in 2000', () => {
    const { lines, isIndexed } = readLines('gdp', 'regions');
    expect(isIndexed).toBe(true);
    expect(lines.map(({ history }) => history[0].value)).toEqual(lines.map(() => 100));
    expect(lines[0].history.at(-1)?.value).toBeCloseTo(349, 0);
    expect(readLines('coffee-production', 'regions').startless).toEqual(['europe']);
  });
});
