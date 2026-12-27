import { createChangeLens, hasStatuses, isAtFloor, isNotAveragedId, isOutput } from './lens';
import {
  compareOutput,
  compareRates,
  findChangeBase,
  findSparseYear,
  getFigureSpan,
  measureYear,
  type Figure,
} from './measurements';
import { WORLD_PLACE, type Place } from './places';
import { getYear, shiftYears, type Period } from './periods';
import { getLatest, getValueIn, WORLD_CODE } from './series';
import type { ChangeWindow, Indicator, IndicatorId, PeriodValue, Series } from './types';
import type { DatedChange } from './verdict';

export type GroupMethod = 'average' | 'sum' | 'density' | 'status-share';

export type PlaceMethod = GroupMethod | 'source' | 'not-averaged';

export interface PlaceCoverage {
  count: number;
  of: number;
  share: number;
  estimates: number;
}

export interface PlaceFigure {
  value: number;
  period: Period;
  isEstimate: boolean;
  coverage: PlaceCoverage | null;
}

export interface PlaceChange extends DatedChange {
  basePeriod: Period;
  coverage: PlaceCoverage | null;
}

export interface FigureReader {
  method: PlaceMethod;
  readYear: (year: Period) => PlaceFigure | null;
  readChange: (year: Period, windowYears: ChangeWindow) => PlaceChange | null;
  findLatest: (until: Period | null) => PlaceFigure | null;
  getCoverage: (year: Period) => PlaceCoverage;
}

export interface PlaceSeries {
  indicator: Indicator;
  series: Series;
  population: Series;
  place: Place;
  countryCodes: readonly string[];
}

interface MemberFigure {
  iso3: string;
  period: Period;
  value: number;
  isEstimate: boolean;
  people: number;
}

interface MemberEnds {
  latest: MemberFigure;
  base: MemberFigure;
}

interface MemberSpan {
  latest: MemberFigure;
  basePeriod: Period;
}

interface GroupEnd {
  period: Period;
  figures: readonly MemberFigure[];
}

interface GroupYear {
  figures: ReadonlyMap<string, MemberFigure>;
  people: number;
}

type ReadYear = FigureReader['readYear'];

type TestFigures = (figures: readonly MemberFigure[]) => boolean;

export const MIN_POPULATION_SHARE = 0.85;

const DENSITIES: readonly IndicatorId[] = ['population-density'];

export function hasWorldFigure({ values }: Series): boolean {
  return values[WORLD_CODE]?.some((value) => value !== null) ?? false;
}

export function getPlaceMethod(indicator: Indicator, series: Series, { id }: Place): PlaceMethod {
  if (id === WORLD_PLACE && hasWorldFigure(series)) return 'source';
  if (isNotAveragedId(indicator.id)) return 'not-averaged';
  if (hasStatuses(indicator)) return 'status-share';
  if (isOutput(indicator)) return 'sum';
  return DENSITIES.includes(indicator.id) ? 'density' : 'average';
}

function sumOf(figures: readonly MemberFigure[], read: (figure: MemberFigure) => number): number {
  return figures.reduce((total, figure) => total + read(figure), 0);
}

function isMostlyEstimated(figures: readonly MemberFigure[]): boolean {
  const estimates = figures.filter(({ isEstimate }) => isEstimate);
  return sumOf(estimates, ({ people }) => people) > sumOf(figures, ({ people }) => people) / 2;
}

function getSpanYears(spans: readonly MemberSpan[]): number {
  const people = spans.reduce((total, { latest }) => total + latest.people, 0);
  const years = spans.reduce(
    (total, { latest, basePeriod }) =>
      total + latest.people * (getYear(latest.period) - getYear(basePeriod)),
    0,
  );
  return Math.round(years / people);
}

function combine(method: GroupMethod, figures: readonly MemberFigure[]): number {
  if (method === 'sum') return sumOf(figures, ({ value }) => value);
  const people = sumOf(figures, (figure) => figure.people);
  if (method === 'status-share') {
    const inFirst = figures.filter(({ value }) => value === 0);
    return (sumOf(inFirst, (figure) => figure.people) / people) * 100;
  }
  return method === 'density'
    ? people / sumOf(figures, (figure) => figure.people / figure.value)
    : sumOf(figures, (figure) => figure.people * figure.value) / people;
}

function createFindLatest(
  { indicator, series, countryCodes }: PlaceSeries,
  readYear: ReadYear,
  isComputed: boolean,
): FigureReader['findLatest'] {
  const { timing } = indicator;
  const sparseYear = timing.type === 'sparse' ? findSparseYear(series, countryCodes) : null;
  return (until) => {
    let ceiling = until;
    let floor = series.periods[0];
    if (timing.type === 'sparse') {
      if (sparseYear === null) return null;
      const newest = until !== null && until < sparseYear ? until : sparseYear;
      if (isComputed) ceiling = newest;
      floor = getFigureSpan(indicator, newest).from ?? floor;
    }
    for (const year of series.periods.toReversed()) {
      if (year < floor) return null;
      const figure = ceiling === null || year <= ceiling ? readYear(year) : null;
      if (figure !== null) return figure;
    }
    return null;
  };
}

function createSourceReader(request: PlaceSeries): FigureReader {
  const { indicator, series, place } = request;
  const readYear: ReadYear = (year) => {
    const { value, isEstimate } = getValueIn(series, WORLD_CODE, year);
    return value === null ? null : { value, period: year, isEstimate, coverage: null };
  };
  return {
    method: 'source',
    readYear,
    readChange: (year, windowYears) => {
      const measurement = measureYear(
        createChangeLens(indicator, windowYears),
        series,
        WORLD_CODE,
        year,
      );
      if (measurement === null || measurement.basePeriod === null) return null;
      return { ...measurement, basePeriod: measurement.basePeriod, coverage: null };
    },
    findLatest: createFindLatest(request, readYear, false),
    getCoverage: () => ({
      count: place.members.length,
      of: place.members.length,
      share: 1,
      estimates: 0,
    }),
  };
}

function createGroupReader(request: PlaceSeries, method: GroupMethod): FigureReader {
  const { indicator, series, population, place } = request;
  const { members } = place;
  const years = new Map<Period, GroupYear>();

  const weigh = (iso3: string, entry: PeriodValue | null, year: Period): MemberFigure | null => {
    const people = getValueIn(population, iso3, year).value;
    if (!entry || entry.value === null || people === null) return null;
    if (method === 'density' && entry.value <= 0) return null;
    return { ...entry, iso3, value: entry.value, people };
  };

  const readGroupYear = (year: Period): GroupYear => {
    const known = years.get(year);
    if (known) return known;
    const figures = new Map<string, MemberFigure>();
    const { from, to } = getFigureSpan(indicator, year);
    let total = 0;
    for (const iso3 of members) {
      total += getValueIn(population, iso3, year).value ?? 0;
      const figure = weigh(iso3, getLatest(series, iso3, from, to), year);
      if (figure) figures.set(iso3, figure);
    }
    const groupYear = { figures, people: total };
    years.set(year, groupYear);
    return groupYear;
  };

  const measureCoverage = (figures: readonly MemberFigure[], year: Period): PlaceCoverage => {
    const { people } = readGroupYear(year);
    const covered = sumOf(figures, (figure) => figure.people);
    return {
      count: figures.length,
      of: members.length,
      share: people === 0 ? 0 : covered / people,
      estimates: figures.filter(({ isEstimate }) => isEstimate).length,
    };
  };

  const getCoverage = (year: Period) =>
    measureCoverage([...readGroupYear(year).figures.values()], year);

  const readYear: ReadYear = (year) => {
    const coverage = getCoverage(year);
    if (coverage.share < MIN_POPULATION_SHARE) return null;
    const figures = [...readGroupYear(year).figures.values()];
    return {
      value: combine(method, figures),
      period: year,
      isEstimate: isMostlyEstimated(figures),
      coverage,
    };
  };

  const listSpans = (year: Period, windowYears: ChangeWindow): MemberSpan[] =>
    [...readGroupYear(year).figures.values()].flatMap((latest) => {
      const { iso3, period } = latest;
      const basePeriod = findChangeBase(indicator, series, iso3, period, windowYears);
      const isKnown = basePeriod !== null && getValueIn(series, iso3, basePeriod).value !== null;
      return isKnown ? [{ latest, basePeriod }] : [];
    });

  const listEnds = (spans: readonly MemberSpan[], baseYear: Period): MemberEnds[] =>
    spans.flatMap(({ latest, basePeriod }) => {
      const base = weigh(latest.iso3, getValueIn(series, latest.iso3, basePeriod), baseYear);
      return base ? [{ latest, base }] : [];
    });

  const compareEnds = (ends: readonly MemberEnds[]): Figure | null => {
    const latest = combine(method, ends.map((end) => end.latest));
    const base = combine(method, ends.map((end) => end.base));
    if (method === 'sum') return compareOutput(latest, base);
    const value = compareRates(latest, base, indicator.change.valueStyle);
    return value === null ? null : { value, output: null };
  };

  return {
    method,
    readYear,
    readChange: (year, windowYears) => {
      const spans = listSpans(year, windowYears);
      if (spans.length === 0) return null;
      const basePeriod = shiftYears(year, -getSpanYears(spans));
      const ends = listEnds(spans, basePeriod);
      const groupEnds: GroupEnd[] = [
        { period: basePeriod, figures: ends.map(({ base }) => base) },
        { period: year, figures: ends.map(({ latest }) => latest) },
      ];
      const [coverage] = groupEnds
        .map(({ period, figures }) => measureCoverage(figures, period))
        .toSorted((a, b) => a.share - b.share);
      if (coverage.share < MIN_POPULATION_SHARE) return null;
      const figure = compareEnds(ends);
      const listPeriods = (test: TestFigures) =>
        groupEnds.filter(({ figures }) => test(figures)).map(({ period }) => period);
      return (
        figure && {
          ...figure,
          period: year,
          basePeriod,
          estimatedPeriods: listPeriods(isMostlyEstimated),
          flooredPeriods: listPeriods((figures) =>
            figures.every(({ value }) => isAtFloor(indicator, value)),
          ),
          coverage,
        }
      );
    },
    findLatest: createFindLatest(request, readYear, true),
    getCoverage,
  };
}

export function createFigureReader(request: PlaceSeries): FigureReader {
  const { indicator, series, place } = request;
  const method = getPlaceMethod(indicator, series, place);
  if (method === 'source') return createSourceReader(request);
  if (method !== 'not-averaged') return createGroupReader(request, method);
  return {
    ...createGroupReader(request, 'average'),
    method,
    readYear: () => null,
    readChange: () => null,
    findLatest: () => null,
  };
}
