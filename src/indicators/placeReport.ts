import type { Country } from '../data/types';
import { getHistoryCodes, INDICATORS, POPULATION_SERIES_CODE } from './catalogue';
import { createLevelLens, isQuarterly } from './lens';
import { hidesChange, planMeasure } from './measurements';
import { isRecent, type Period, type PeriodSpan } from './periods';
import {
  createFigureReader,
  type FigureReader,
  type PlaceChange,
  type PlaceCoverage,
  type PlaceFigure,
  type PlaceMethod,
  type PlaceSeries,
} from './placeFigures';
import { countMembers, listMembers, type MemberCounts, type MemberReport } from './placeMembers';
import { buildPlaces, WORLD_PLACE, type PlaceId, type PlacesById } from './places';
import type { ChangeWindow, Indicator, PeriodValue, Series, SeriesByCode } from './types';
import { judgeChange, type Verdict } from './verdict';

export type VerdictGap =
  | 'not-averaged'
  | 'no-recent-figure'
  | 'not-enough-data'
  | 'window-not-offered'
  | 'no-output'
  | 'below-floor';

export interface PlaceRequest {
  indicator: Indicator;
  placeId: PlaceId;
  windowYears: ChangeWindow | null;
  chosenYear: Period | null;
}

export interface PlaceReport {
  indicator: Indicator;
  series: Series;
  placeId: PlaceId;
  windowYears: ChangeWindow | null;
  method: PlaceMethod;
  figure: PlaceFigure | null;
  outdated: PlaceFigure | null;
  coverage: PlaceCoverage;
  change: PlaceChange | null;
  before: PlaceChange | null;
  verdict: Verdict | null;
  gap: VerdictGap | null;
  history: PeriodValue[];
  members: MemberCounts;
  rows: readonly MemberReport[];
}

export interface PlaceReports {
  places: PlacesById;
  getReport: (request: PlaceRequest) => PlaceReport | null;
}

export type ReadPlaces = (allSeries: SeriesByCode) => PlaceReports | null;

interface KnownPopulation {
  series: Series;
  places: PlacesById;
}

interface KnownSeries {
  series: Series;
  readers: Map<PlaceId, FigureReader>;
  reports: Map<string, PlaceReport>;
}

interface GapSource extends Pick<PlaceReport, 'method' | 'figure' | 'outdated' | 'change'> {
  isWindowOffered: boolean;
}

export const PLACE_INDICATORS: readonly Indicator[] = INDICATORS.filter(
  (indicator) => !isQuarterly(indicator),
);

export function getPlaceIndicator(indicator: Indicator): Indicator {
  if (!isQuarterly(indicator)) return indicator;
  const { annual } = getHistoryCodes(indicator);
  return PLACE_INDICATORS.find(({ seriesCode }) => seriesCode === annual) ?? indicator;
}

function findGap(report: GapSource): VerdictGap | null {
  const { method, figure, outdated, change, isWindowOffered } = report;
  if (method === 'not-averaged') return 'not-averaged';
  if (outdated !== null) return 'no-recent-figure';
  if (figure === null) return 'not-enough-data';
  if (!isWindowOffered) return 'window-not-offered';
  if (change === null) return 'not-enough-data';
  if (change.output?.state === 'none') return 'no-output';
  return hidesChange(change) ? 'below-floor' : null;
}

function getMapSpan(
  { indicator, series, countryCodes }: PlaceSeries,
  chosenYear: Period | null,
): PeriodSpan | null {
  return planMeasure(createLevelLens(indicator), series, countryCodes, chosenYear)?.span ?? null;
}

function getPlaceHistory({ periods }: Series, reader: FigureReader): PeriodValue[] {
  const last = reader.findLatest(null)?.period ?? null;
  return periods.map((period) => {
    const figure = last !== null && period <= last ? reader.readYear(period) : null;
    return { period, value: figure?.value ?? null, isEstimate: figure?.isEstimate ?? false };
  });
}

function buildReport(
  source: PlaceSeries,
  reader: FigureReader,
  { windowYears, chosenYear }: PlaceRequest,
): PlaceReport {
  const { indicator, series, place } = source;
  const offered = windowYears !== null && indicator.change.thresholds[windowYears] ? windowYears : null;
  const readChange = (year: Period | undefined) =>
    offered === null || year === undefined ? null : reader.readChange(year, offered);
  const latest = reader.findLatest(chosenYear);
  const mapSpan = getMapSpan(source, chosenYear);
  const isOutdated = latest !== null && mapSpan !== null && !isRecent(latest.period, mapSpan.to);
  const figure = isOutdated ? null : latest;
  const outdated = isOutdated ? latest : null;
  const change = readChange(figure?.period);
  const before = readChange(change?.basePeriod);
  const table = listMembers(source, windowYears, {
    mapSpan,
    figureYear: figure?.period ?? null,
    chosenYear,
  });
  return {
    indicator,
    series,
    placeId: place.id,
    windowYears,
    method: reader.method,
    figure,
    outdated,
    coverage: figure?.coverage ?? reader.getCoverage(table.year ?? series.periods[0]),
    change,
    before,
    verdict: offered === null ? null : judgeChange(indicator, offered, change, before),
    gap: findGap({
      method: reader.method,
      figure,
      outdated,
      change,
      isWindowOffered: offered !== null,
    }),
    history: getPlaceHistory(series, reader),
    members: countMembers(table),
    rows: table.rows,
  };
}

export function isComputedWorld({ placeId, method }: PlaceReport): boolean {
  return placeId === WORLD_PLACE && method !== 'source' && method !== 'not-averaged';
}

export function createPlaceReader(countries: readonly Country[]): ReadPlaces {
  const countryCodes = countries.map(({ iso3 }) => iso3);
  let known: KnownPopulation | null = null;
  let knownSeries = new Map<string, KnownSeries>();

  const findSeries = ({ id, seriesCode }: Indicator, allSeries: SeriesByCode): KnownSeries | null => {
    const series = allSeries.get(seriesCode);
    if (!series) return null;
    const cached = knownSeries.get(id);
    if (cached?.series === series) return cached;
    const created: KnownSeries = { series, readers: new Map(), reports: new Map() };
    knownSeries.set(id, created);
    return created;
  };

  return (allSeries) => {
    const population = allSeries.get(POPULATION_SERIES_CODE);
    if (!population) return null;
    if (known?.series !== population) {
      known = { series: population, places: buildPlaces(countries, population) };
      knownSeries = new Map();
    }
    const { places } = known;
    const getSource = ({ indicator, placeId }: PlaceRequest, series: Series): PlaceSeries => ({
      indicator,
      series,
      population,
      place: places[placeId],
      countryCodes,
    });

    return {
      places,
      getReport: (request) => {
        const { indicator, placeId, windowYears, chosenYear } = request;
        const found = findSeries(indicator, allSeries);
        if (!found) return null;
        const key = `${placeId} ${windowYears} ${chosenYear}`;
        const cached = found.reports.get(key);
        if (cached) return cached;
        const source = getSource(request, found.series);
        const reader = found.readers.get(placeId) ?? createFigureReader(source);
        found.readers.set(placeId, reader);
        const report = buildReport(source, reader, request);
        found.reports.set(key, report);
        return report;
      },
    };
  };
}
