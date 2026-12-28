import type { Country } from '../data/types';
import { getHistoryCodes, INDICATORS, POPULATION_SERIES_CODE } from './catalogue';
import type { IndicatorView } from './indicatorView';
import { createLevelLens, hasChange, isQuarterly, isSparse } from './lens';
import { findSparseYear, hidesChange, measureYear, planMeasure } from './measurements';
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
import { judgeChange, judgeMeasurement, type JudgedSpan, type Verdict } from './verdict';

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

export type MembersReport = Pick<
  PlaceReport,
  'indicator' | 'series' | 'windowYears' | 'members' | 'rows'
>;

export type PlaceVerdict = Pick<PlaceReport, 'indicator' | 'method' | 'verdict' | 'gap'>;

export interface PlaceReports {
  places: PlacesById;
  getVerdict: (request: PlaceRequest) => PlaceVerdict | null;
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

interface PlaceJudgement
  extends PlaceVerdict,
    Pick<PlaceReport, 'figure' | 'outdated' | 'change' | 'before'> {
  mapSpan: PeriodSpan | null;
}

interface PlaceSource {
  source: PlaceSeries;
  reader: FigureReader;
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

function getNewestYear(
  { indicator, series, countryCodes }: PlaceSeries,
  method: PlaceMethod,
  mapSpan: PeriodSpan | null,
): Period | null {
  const newest = mapSpan?.to ?? null;
  const reference =
    isSparse(indicator) && method !== 'source' ? findSparseYear(series, countryCodes) : null;
  return reference !== null && newest !== null && reference < newest ? reference : newest;
}

function getPlaceHistory(
  { indicator, series: { periods } }: PlaceSeries,
  reader: FigureReader,
): PeriodValue[] {
  const hasLine = hasChange(indicator) || reader.method === 'source';
  const last = hasLine ? (reader.findLatest(null)?.period ?? null) : null;
  return periods.map((period) => {
    const figure = last !== null && period <= last ? reader.readYear(period) : null;
    return { period, value: figure?.value ?? null, isEstimate: figure?.isEstimate ?? false };
  });
}

function judgePlace(
  { source, reader }: PlaceSource,
  { windowYears, chosenYear }: PlaceRequest,
): PlaceJudgement {
  const { indicator } = source;
  const { method } = reader;
  const offered = windowYears !== null && indicator.change.thresholds[windowYears] ? windowYears : null;
  const readChange = (year: Period | undefined) =>
    offered === null || year === undefined ? null : reader.readChange(year, offered);
  const latest = reader.findLatest(chosenYear);
  const mapSpan = getMapSpan(source, chosenYear);
  const newest = getNewestYear(source, method, mapSpan);
  const isOutdated = latest !== null && newest !== null && !isRecent(latest.period, newest);
  const figure = isOutdated ? null : latest;
  const outdated = isOutdated ? latest : null;
  const change = readChange(figure?.period);
  const before = readChange(change?.basePeriod);
  return {
    indicator,
    method,
    mapSpan,
    figure,
    outdated,
    change,
    before,
    verdict: offered === null ? null : judgeChange(indicator, offered, change, before),
    gap: findGap({ method, figure, outdated, change, isWindowOffered: offered !== null }),
  };
}

function buildReport(found: PlaceSource, request: PlaceRequest): PlaceReport {
  const { source, reader } = found;
  const { indicator, series, place } = source;
  const { windowYears, chosenYear } = request;
  const { mapSpan, ...judgement } = judgePlace(found, request);
  const { figure } = judgement;
  const table = listMembers(source, windowYears, {
    mapSpan,
    figureYear: figure?.period ?? null,
    chosenYear,
  });
  return {
    ...judgement,
    series,
    placeId: place.id,
    windowYears,
    coverage: figure?.coverage ?? reader.getCoverage(table.year ?? series.periods[0]),
    history: getPlaceHistory(source, reader),
    members: countMembers(table, indicator, windowYears),
    rows: table.rows,
  };
}

function readMember({ lens, series, measurements }: IndicatorView, iso3: string): MemberReport {
  const measurement = measurements.get(iso3) ?? null;
  if (lens.windowYears === null || measurement === null) {
    return { iso3, level: measurement, change: null, verdict: null };
  }
  return {
    iso3,
    level: measureYear(createLevelLens(lens.indicator), series, iso3, measurement.period),
    change: measurement,
    verdict: judgeMeasurement(lens, series, iso3, measurement),
  };
}

export function readMembers(view: IndicatorView, countryCodes: readonly string[]): MembersReport {
  const { series, span } = view;
  const { indicator, windowYears } = view.lens;
  const rows = countryCodes.map((iso3) => readMember(view, iso3));
  const members = countMembers({ year: span.to, rows }, indicator, windowYears);
  return { indicator, series, windowYears, members, rows };
}

export function isComputedWorld({ placeId, method }: PlaceReport): boolean {
  return placeId === WORLD_PLACE && method !== 'source' && method !== 'not-averaged';
}

export function getJudgedSpan({ change, verdict }: PlaceReport): JudgedSpan | null {
  return change && { span: { from: change.basePeriod, to: change.period }, verdict };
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
    const getSource = (
      { indicator, placeId }: PlaceRequest,
      { series, readers }: KnownSeries,
    ): PlaceSource => {
      const place = places[placeId];
      const source: PlaceSeries = { indicator, series, population, place, countryCodes };
      const reader = readers.get(placeId) ?? createFigureReader(source);
      readers.set(placeId, reader);
      return { source, reader };
    };

    return {
      places,
      getVerdict: (request) => {
        const found = findSeries(request.indicator, allSeries);
        return found && judgePlace(getSource(request, found), request);
      },
      getReport: (request) => {
        const { indicator, placeId, windowYears, chosenYear } = request;
        const found = findSeries(indicator, allSeries);
        if (!found) return null;
        const key = `${placeId} ${windowYears} ${chosenYear}`;
        const cached = found.reports.get(key);
        if (cached) return cached;
        const report = buildReport(getSource(request, found), request);
        found.reports.set(key, report);
        return report;
      },
    };
  };
}
