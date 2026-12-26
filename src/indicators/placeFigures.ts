import { createChangeLens, isOutput, isSparse } from './lens';
import {
  BASE_TOLERANCE_YEARS,
  compareOutput,
  compareRates,
  findSparseYear,
  listBaseYears,
  measureYear,
  type Figure,
} from './measurements';
import { WORLD_PLACE, type Place } from './places';
import { shiftYears, type Period } from './periods';
import { getLatest, getValueIn, WORLD_CODE } from './series';
import type { ChangeWindow, Indicator, IndicatorId, PeriodValue, Series } from './types';
import type { DatedChange } from './verdict';

export type GroupMethod = 'average' | 'sum' | 'density';

export type PlaceMethod = GroupMethod | 'source' | 'not-averaged';

export interface PlaceCoverage {
  count: number;
  of: number;
  share: number;
}

export interface PlaceFigure {
  value: number;
  period: Period;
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
  people: number;
}

interface MemberEnds {
  latest: MemberFigure;
  base: MemberFigure;
}

interface GroupYear {
  figures: ReadonlyMap<string, MemberFigure>;
  people: number;
}

type ReadYear = FigureReader['readYear'];

export const MIN_POPULATION_SHARE = 0.85;

const NOT_AVERAGED: readonly IndicatorId[] = ['inequality'];
const DENSITIES: readonly IndicatorId[] = ['population-density'];

export function hasWorldFigure({ values }: Series): boolean {
  return values[WORLD_CODE]?.some((value) => value !== null) ?? false;
}

export function getPlaceMethod(indicator: Indicator, series: Series, { id }: Place): PlaceMethod {
  if (NOT_AVERAGED.includes(indicator.id)) return 'not-averaged';
  if (id === WORLD_PLACE && hasWorldFigure(series)) return 'source';
  if (isOutput(indicator)) return 'sum';
  return DENSITIES.includes(indicator.id) ? 'density' : 'average';
}

function readMember(
  { timing }: Indicator,
  series: Series,
  iso3: string,
  year: Period,
): PeriodValue | null {
  return timing.type === 'sparse'
    ? getLatest(series, iso3, shiftYears(year, 1 - timing.spanYears), year)
    : getValueIn(series, iso3, year);
}

function sumOf(figures: readonly MemberFigure[], read: (figure: MemberFigure) => number): number {
  return figures.reduce((total, figure) => total + read(figure), 0);
}

function combine(method: GroupMethod, figures: readonly MemberFigure[]): number {
  if (method === 'sum') return sumOf(figures, ({ value }) => value);
  const people = sumOf(figures, (figure) => figure.people);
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
      floor = shiftYears(newest, 1 - timing.spanYears);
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
    const { value } = getValueIn(series, WORLD_CODE, year);
    return value === null ? null : { value, period: year, coverage: null };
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
      const { value, output, period, basePeriod } = measurement;
      return { value, output, period, basePeriod, coverage: null };
    },
    findLatest: createFindLatest(request, readYear, false),
    getCoverage: () => ({ count: place.members.length, of: place.members.length, share: 1 }),
  };
}

function createGroupReader(request: PlaceSeries, method: GroupMethod): FigureReader {
  const { indicator, series, population, place } = request;
  const { members } = place;
  const years = new Map<Period, GroupYear>();

  const readGroupYear = (year: Period): GroupYear => {
    const known = years.get(year);
    if (known) return known;
    const figures = new Map<string, MemberFigure>();
    let total = 0;
    for (const iso3 of members) {
      const people = getValueIn(population, iso3, year).value;
      if (people === null) continue;
      total += people;
      const figure = readMember(indicator, series, iso3, year);
      if (!figure || figure.value === null) continue;
      if (method === 'density' && figure.value <= 0) continue;
      figures.set(iso3, { iso3, period: figure.period, value: figure.value, people });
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
    };
  };

  const getCoverage = (year: Period) =>
    measureCoverage([...readGroupYear(year).figures.values()], year);

  const readYear: ReadYear = (year) => {
    const coverage = getCoverage(year);
    if (coverage.share < MIN_POPULATION_SHARE) return null;
    const value = combine(method, [...readGroupYear(year).figures.values()]);
    return { value, period: year, coverage };
  };

  const listEnds = (year: Period, baseYear: Period): MemberEnds[] => {
    const bases = readGroupYear(baseYear).figures;
    return [...readGroupYear(year).figures.values()].flatMap((latest) => {
      const base = bases.get(latest.iso3);
      return base && base.period !== latest.period ? [{ latest, base }] : [];
    });
  };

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
      const tolerance = isSparse(indicator) ? BASE_TOLERANCE_YEARS[windowYears] : 0;
      for (const baseYear of listBaseYears(year, windowYears, tolerance)) {
        const ends = listEnds(year, baseYear);
        const coverages = [
          measureCoverage(ends.map(({ latest }) => latest), year),
          measureCoverage(ends.map(({ base }) => base), baseYear),
        ];
        const [coverage] = coverages.toSorted((a, b) => a.share - b.share);
        if (coverage.share < MIN_POPULATION_SHARE) continue;
        const figure = compareEnds(ends);
        if (figure) return { ...figure, period: year, basePeriod: baseYear, coverage };
      }
      return null;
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
