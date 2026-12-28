import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../data/types';
import { findIndicator } from './catalogue';
import { buildIndicatorView } from './indicatorView';
import {
  CHANGE_WINDOWS,
  createChangeLens,
  createLevelLens,
  hasChange,
  hasChangeMap,
  hasLevelMap,
  hasStatuses,
} from './lens';
import { getBandIndex } from './bands';
import { isEstimate } from './measurements';
import { parseSeries } from './parseSeries';
import {
  createPlaceReader,
  PLACE_INDICATORS,
  readMembers,
  type PlaceReport,
  type PlaceReports,
} from './placeReport';
import { PLACE_IDS, type PlaceId } from './places';
import type { ChangeWindow, Indicator, IndicatorId } from './types';
import {
  buildPlaceLines,
  listCountryClusters,
  listLevelBands,
  listLevelEnds,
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
const countryCodes = countries.map(({ iso3 }) => iso3);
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
    ['unemployment', { improving: 76, slowing: 13, steady: 53, worsening: 33 }],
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
    const changing = PLACE_INDICATORS.filter(
      (indicator) => hasChange(indicator) && !hasStatuses(indicator),
    );
    for (const { id } of changing) {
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

const WITHOUT_CHANGE: readonly IndicatorId[] = [
  'older-people-with-pension',
  'public-employees',
  'jobs-exposed-to-ai',
  'health-coverage',
];

describe('an indicator without change', () => {
  it('is only the ones that give no window', () => {
    const ids = PLACE_INDICATORS.filter((indicator) => !hasChange(indicator)).map(({ id }) => id);
    expect(ids.toSorted()).toEqual(WITHOUT_CHANGE.toSorted());
  });

  it.each(WITHOUT_CHANGE)('has no change and no verdict for %s in any place', (id) => {
    for (const placeId of PLACE_IDS) {
      const report = read(id, placeId);
      const { change, verdict, gap, rows, members, history, method } = report;
      expect([change, verdict]).toEqual([null, null]);
      expect(history.some(({ value }) => value !== null)).toBe(method === 'source');
      expect(['window-not-offered', 'not-enough-data', 'no-recent-figure']).toContain(gap);
      expect(rows.every((row) => row.change === null && row.verdict === null)).toBe(true);
      expect(members.missing).toBe(rows.filter(({ level }) => level === null).length);
      expect(members.estimates).toBe(rows.filter(({ level }) => level && isEstimate(level)).length);
    }
  });

  it.each(WITHOUT_CHANGE)('puts every country with a figure of %s in the band of the map', (id) => {
    const report = read(id);
    const { thresholds } = createLevelLens(report.indicator).scale;
    const bands = listLevelBands(report);
    const { of, missing } = report.members;
    expect(bands).toHaveLength(thresholds.length + 1);
    expect(bands.reduce((sum, { count }) => sum + count, 0)).toBe(of - missing);
    bands.forEach(({ members }, index) => {
      expect(members.every(({ level }) => getBandIndex(level!.value, thresholds) === index)).toBe(true);
    });
  });
});

describe('listLevelEnds', () => {
  it('counts a tie that does not fit as one entry, and goes on after it', () => {
    const { highest, lowest } = listLevelEnds(read('older-people-with-pension'));
    expect([highest.length, lowest.length]).toEqual([5, 5]);
    expect(highest[0].value).toBe(100);
    expect(highest[0].members.length).toBeGreaterThan(50);
    expect(highest[1].members).toHaveLength(1);
    expect(highest[1].value).toBeLessThan(100);
  });

  it('leaves out the estimates', () => {
    const { highest, lowest } = listLevelEnds(read('health-coverage'));
    const members = [...highest, ...lowest].flatMap((entry) => entry.members);
    expect(members.some(({ level }) => level && isEstimate(level))).toBe(false);
    expect(members.some(({ iso3 }) => iso3 === 'MEX')).toBe(false);
    expect(lowest[0].members[0].iso3).toBe('USA');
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
    expect(readLines('central-government-debt', 'blocs').isIndexed).toBe(false);
    expect(readLines('coffee-production', 'regions').startless).toEqual(['europe']);
  });
});

describe('readMembers', () => {
  const PICKED = ['BRA', 'ARG', 'AFG'];
  const view = (id: IndicatorId, windowYears: ChangeWindow | null) => {
    const indicator = findIndicator(id) as Indicator;
    const lens = windowYears
      ? createChangeLens(indicator, windowYears)
      : createLevelLens(indicator);
    return buildIndicatorView(lens, allSeries.get(indicator.seriesCode)!, countryCodes);
  };

  it('keeps the asked countries in their order and counts them', () => {
    const picked = readMembers(view('unemployment', 3), PICKED);
    expect(picked.rows.map(({ iso3 }) => iso3)).toEqual(PICKED);
    const { of, improving, steady, worsening, missing } = picked.members;
    expect([of, improving + steady + worsening + missing]).toEqual([3, 3]);
    const listed = listCountryClusters(picked).flatMap(({ members }) => members);
    expect(listed).toHaveLength(of - missing);
  });

  it('has a row without data for a country that the map does not paint', () => {
    const picked = readMembers(view('big-mac-price', 3), ['BRA', 'ZZZ']);
    expect(picked.rows[1]).toEqual({ iso3: 'ZZZ', level: null, change: null, verdict: null });
    expect(picked.members).toMatchObject({ of: 2, missing: 1 });
  });

  it('counts Taiwan, which has no population figure, as the map does', () => {
    const { rows } = read('unemployment');
    expect(rows.find(({ iso3 }) => iso3 === 'TWN')?.level).not.toBeNull();
    expect(read('unemployment', 'asia').rows.map(({ iso3 }) => iso3)).toContain('TWN');
    expect(read('poverty', 'asia').rows.map(({ iso3 }) => iso3)).not.toContain('TWN');
  });

  it.each(PLACE_INDICATORS.map(({ id }) => id))('has the countries of the map: %s', (id) => {
    const indicator = findIndicator(id) as Indicator;
    const windows = CHANGE_WINDOWS.filter((years) => hasChangeMap(indicator) && indicator.change.thresholds[years]);
    for (const windowYears of [...(hasLevelMap(indicator) ? [null] : []), ...windows]) {
      const shown = view(id, windowYears);
      const { of, missing } = readMembers(shown, read(id).rows.map(({ iso3 }) => iso3)).members;
      expect([of - missing, missing]).toEqual([shown.withData, shown.withoutData]);
    }
  });

  it('counts by figure when no change is shown', () => {
    const indicator = findIndicator('unemployment') as Indicator;
    const level = reports.getReport({
      indicator,
      placeId: 'world',
      windowYears: null,
      chosenYear: '2015',
    }) as PlaceReport;
    const { year, of, missing, improving, estimates } = level.members;
    const known = level.rows.filter((row) => row.level !== null);
    expect([year, improving, of - missing]).toEqual(['2015', 0, known.length]);
    expect(estimates).toBe(known.filter((row) => row.level && isEstimate(row.level)).length);
    expect(listLevelBands(level).reduce((sum, { count }) => sum + count, 0)).toBe(known.length);
  });
});
