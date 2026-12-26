import type { Period } from './periods';
import type { PeriodValue, Series, SeriesValue } from './types';

export const WORLD_CODE = 'WLD';

const MIN_COVERAGE = 0.6;
const RAISED_FLAG = '1';

function readAt(series: Series, code: string, index: number): PeriodValue {
  return {
    period: series.periods[index],
    value: series.values[code]?.[index] ?? null,
    isEstimate: series.estimates[code]?.[index] === RAISED_FLAG,
  };
}

export function getValueIn(series: Series, code: string, period: Period): PeriodValue {
  const index = series.periods.indexOf(period);
  return index === -1 ? { period, value: null, isEstimate: false } : readAt(series, code, index);
}

export function getHistory(series: Series, code: string): PeriodValue[] {
  return series.periods.map((_, index) => readAt(series, code, index));
}

export function hasProduced(history: readonly PeriodValue[]): boolean {
  return history.some(({ value }) => value !== null && value > 0);
}

export function getLatest(
  series: Series,
  code: string,
  from: Period | null = null,
  to: Period | null = null,
): PeriodValue | null {
  const values = series.values[code] ?? [];
  const isInside = (period: Period) => period >= (from ?? period) && period <= (to ?? period);
  const index = series.periods.findLastIndex(
    (period, position) => (values[position] ?? null) !== null && isInside(period),
  );
  return index === -1 ? null : readAt(series, code, index);
}

export function isSameSurvey(series: Series, code: string, a: Period, b: Period): boolean {
  const surveys = series.surveys[code];
  if (surveys === undefined) return true;
  return surveys[series.periods.indexOf(a)] === surveys[series.periods.indexOf(b)];
}

export function hasEuroAreaValue(series: Series, code: string, period: Period): boolean {
  return series.euroArea[code]?.[series.periods.indexOf(period)] === RAISED_FLAG;
}

export function getBreaksAfter(series: Series, code: string, from: Period, to: Period): Period[] {
  const flags = series.breaks[code] ?? '';
  return series.periods.filter(
    (period, index) => flags[index] === RAISED_FLAG && period > from && period <= to,
  );
}

function countCovered(series: Series, countryCodes: readonly string[], index: number): number {
  return countryCodes.filter((code) => (series.values[code]?.[index] ?? null) !== null).length;
}

export function findLatestCovered(
  series: Series,
  countryCodes: readonly string[],
  minCountries: number,
  until: Period | null = null,
): Period | null {
  return (
    series.periods.findLast(
      (period, index) =>
        (until === null || period <= until) &&
        countCovered(series, countryCodes, index) >= minCountries,
    ) ?? null
  );
}

export function findReferenceYear(
  series: Series,
  countryCodes: readonly string[],
  until: Period | null = null,
): Period | null {
  return findLatestCovered(series, countryCodes, countryCodes.length * MIN_COVERAGE, until);
}

export function findFirstCoveredYear(
  series: Series,
  countryCodes: readonly string[],
): Period | null {
  const minCountries = countryCodes.length * MIN_COVERAGE;
  return (
    series.periods.find((_, index) => countCovered(series, countryCodes, index) >= minCountries) ??
    null
  );
}

export function subtract(value: SeriesValue, base: SeriesValue): SeriesValue {
  const precision = 1e9;
  return value === null || base === null
    ? null
    : Math.round((value - base) * precision) / precision;
}
