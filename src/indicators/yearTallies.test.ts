import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Country, WorldTopology } from '../data/types';
import { parseSeries } from './parseSeries';
import { createPlaceReader, PLACE_INDICATORS, type PlaceReport, type PlaceReports } from './placeReport';
import type { PlaceId } from './places';
import { listReportIndicators, type ReportFilter } from './reportFilter';
import type { ChangeWindow } from './types';
import { tallyVerdicts } from './verdictTally';
import { createYearCounter, type YearTally } from './yearTallies';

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

function readAll(
  placeId: PlaceId,
  windowYears: ChangeWindow,
  chosenYear: string | null = null,
  filter: ReportFilter = 'all',
): PlaceReport[] {
  return listReportIndicators(filter).flatMap(
    (indicator) => reports.getReport({ indicator, placeId, windowYears, chosenYear }) ?? [],
  );
}

function count(
  placeId: PlaceId,
  windowYears: ChangeWindow,
  filter: ReportFilter = 'all',
): readonly YearTally[] {
  const current = readAll(placeId, windowYears, null, filter);
  return createYearCounter(reports, current)(() => true) ?? [];
}

describe('createYearCounter', () => {
  it('ends with the current report, for every window', () => {
    for (const windowYears of [1, 3, 5, 10] as const) {
      const { judged } = tallyVerdicts(readAll('g7', windowYears));
      expect(count('g7', windowYears).at(-1)).toMatchObject({
        year: null,
        better: judged.improving + judged.slowing,
        steady: judged.steady,
        worse: judged.worsening,
      });
    }
  });

  it('counts a past year as the report of that year, slowing among the better', () => {
    const years = count('world', 10);
    const { judged } = tallyVerdicts(readAll('world', 10, '2024'));
    expect(judged.slowing).toBeGreaterThan(0);
    expect(years.find(({ year }) => year === '2024')).toMatchObject({
      better: judged.improving + judged.slowing,
      steady: judged.steady,
      worse: judged.worsening,
    });
    expect(years.find(({ year }) => year === '2019')).toEqual({
      year: '2019',
      better: 28,
      steady: 3,
      worse: 3,
      total: 34,
      share: 28 / 34,
    });
  });

  it('starts at the first year that judges half as many indicators as now', () => {
    const years = count('world', 10);
    expect(years[0]).toMatchObject({ year: '2010', total: 31 });
    expect(years).toHaveLength(16);
    expect(count('world', 3)[0].year).toBe('2003');
  });

  it('keeps a later year with too few indicators, without a share', () => {
    const years = count('oceania', 10, 'digital-life');
    expect(years[0].year).toBe('2010');
    expect(years.find(({ year }) => year === '2013')).toMatchObject({ total: 1, share: null });
  });

  it('has no year when nothing is judged', () => {
    expect(count('world', 10, 'trade')).toEqual([]);
  });

  it('counts one year in each step when time is short', () => {
    const step = createYearCounter(reports, readAll('g7', 10));
    expect(step(() => false)).toBeNull();
    expect(step(() => true)).toEqual(count('g7', 10));
  });
});
