import { getYearEarlier, shiftQuarters, shiftYears, type Period, type PeriodSpan } from './periods';
import {
  findLatestCovered,
  findReferenceYear,
  getBreaksAfter,
  getValueIn,
  isSameSurvey,
  subtract,
} from './series';
import type {
  ChangeWindow,
  IndicatorLens,
  PeriodValue,
  Series,
  SeriesValue,
  SparseTiming,
  ValueStyle,
} from './types';

export interface Measurement {
  value: number;
  period: Period;
  basePeriod: Period | null;
  estimatedPeriods: Period[];
  breakPeriods: Period[];
}

export interface MeasurePlan {
  span: PeriodSpan;
  measure: (code: string) => Measurement | null;
}

type MeasureIn = (code: string, period: Period, basePeriod: Period | null) => Measurement | null;

const QUARTERS_SHOWN = 4;
const MIN_COUNTRIES_IN_NEWEST_QUARTER = 5;
const MIN_COUNTRIES_IN_NEWEST_YEAR = 25;
const BASE_TOLERANCE_YEARS: Readonly<Record<ChangeWindow, number>> = { 1: 0, 3: 1, 5: 1, 10: 2 };

function compare(latest: PeriodValue, base: PeriodValue, style: ValueStyle): SeriesValue {
  const difference = subtract(latest.value, base.value);
  if (style !== 'percent-change' || difference === null) return difference;
  return base.value ? (difference / base.value) * 100 : null;
}

function createMeasureIn(series: Series, { valueStyle }: IndicatorLens): MeasureIn {
  return (code, period, basePeriod) => {
    const latest = getValueIn(series, code, period);
    const base = basePeriod === null ? null : getValueIn(series, code, basePeriod);
    const value = base ? compare(latest, base, valueStyle) : latest.value;
    if (value === null) return null;
    const estimated = [base, latest].filter((entry) => entry?.isEstimate);
    return {
      value,
      period,
      basePeriod,
      estimatedPeriods: estimated.flatMap((entry) => (entry ? [entry.period] : [])),
      breakPeriods: basePeriod === null ? [] : getBreaksAfter(series, code, basePeriod, period),
    };
  };
}

function listBack(newest: Period, count: number, shift: typeof shiftYears): Period[] {
  return Array.from({ length: count }, (_, index) => shift(newest, -index));
}

function hasValueIn(series: Series, code: string, period: Period): boolean {
  return getValueIn(series, code, period).value !== null;
}

function planYear(
  lens: IndicatorLens,
  series: Series,
  countryCodes: readonly string[],
  chosenYear: Period | null,
): MeasurePlan | null {
  const year = chosenYear ?? findReferenceYear(series, countryCodes);
  if (year === null) return null;
  const base = lens.windowYears === null ? null : shiftYears(year, -lens.windowYears);
  const measureIn = createMeasureIn(series, lens);
  return { span: { from: base, to: year }, measure: (code) => measureIn(code, year, base) };
}

function planQuarters(
  lens: IndicatorLens,
  series: Series,
  countryCodes: readonly string[],
): MeasurePlan | null {
  const newest = findLatestCovered(series, countryCodes, MIN_COUNTRIES_IN_NEWEST_QUARTER);
  if (newest === null) return null;
  const quarters = listBack(newest, QUARTERS_SHOWN, shiftQuarters);
  const measureIn = createMeasureIn(series, lens);
  const measureQuarter = (code: string, quarter: Period) => {
    if (lens.windowYears === null) return measureIn(code, quarter, null);
    const base = getYearEarlier(quarter);
    return isSameSurvey(series, code, base, quarter) ? measureIn(code, quarter, base) : null;
  };
  return {
    span: { from: quarters[QUARTERS_SHOWN - 1], to: newest },
    measure: (code) => {
      for (const quarter of quarters) {
        const measurement = measureQuarter(code, quarter);
        if (measurement) return measurement;
      }
      return null;
    },
  };
}

export function findBaseYear(
  series: Series,
  code: string,
  year: Period,
  windowYears: ChangeWindow,
): Period | null {
  const target = shiftYears(year, -windowYears);
  const distances = Array.from({ length: BASE_TOLERANCE_YEARS[windowYears] + 1 }, (_, index) => index);
  const candidates = distances.flatMap((distance) => [
    shiftYears(target, -distance),
    shiftYears(target, distance),
  ]);
  return candidates.find((candidate) => hasValueIn(series, code, candidate)) ?? null;
}

export function findNewestYear(series: Series, countryCodes: readonly string[]): Period | null {
  return findLatestCovered(series, countryCodes, 1);
}

function planSparse(
  lens: IndicatorLens,
  { spanYears }: SparseTiming,
  series: Series,
  countryCodes: readonly string[],
  chosenYear: Period | null,
): MeasurePlan | null {
  const newest = chosenYear ?? findNewestYear(series, countryCodes);
  const reference = findLatestCovered(series, countryCodes, MIN_COUNTRIES_IN_NEWEST_YEAR);
  if (newest === null || reference === null) return null;
  const oldest = shiftYears(newest < reference ? newest : reference, 1 - spanYears);
  const years = series.periods.filter((year) => year >= oldest && year <= newest).toReversed();
  const measureIn = createMeasureIn(series, lens);
  return {
    span: { from: oldest, to: newest },
    measure: (code) => {
      const year = years.find((candidate) => hasValueIn(series, code, candidate));
      if (year === undefined) return null;
      if (lens.windowYears === null) return measureIn(code, year, null);
      const base = findBaseYear(series, code, year, lens.windowYears);
      return base === null ? null : measureIn(code, year, base);
    },
  };
}

export function planMeasure(
  lens: IndicatorLens,
  series: Series,
  countryCodes: readonly string[],
  chosenYear: Period | null = null,
): MeasurePlan | null {
  const { timing } = lens.indicator;
  if (timing.type === 'quarterly') return planQuarters(lens, series, countryCodes);
  return timing.type === 'sparse'
    ? planSparse(lens, timing, series, countryCodes, chosenYear)
    : planYear(lens, series, countryCodes, chosenYear);
}
