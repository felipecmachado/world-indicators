import type { Period } from './periods';
import type { PeriodValue, Series, SeriesValue } from './types';

export const WORLD_CODE = 'WLD';

const MIN_COVERAGE = 0.6;
const ESTIMATE_FLAG = '1';

function readAt(series: Series, code: string, index: number): PeriodValue {
  return {
    period: series.periods[index],
    value: series.values[code]?.[index] ?? null,
    isEstimate: series.estimates[code]?.[index] === ESTIMATE_FLAG,
  };
}

export function getValueIn(series: Series, code: string, period: Period): PeriodValue {
  const index = series.periods.indexOf(period);
  return index === -1 ? { period, value: null, isEstimate: false } : readAt(series, code, index);
}

export function getHistory(series: Series, code: string): PeriodValue[] {
  return series.periods.map((_, index) => readAt(series, code, index));
}

export function getLatest(series: Series, code: string): PeriodValue | null {
  return getHistory(series, code).findLast(({ value }) => value !== null) ?? null;
}

function countCovered(series: Series, countryCodes: readonly string[], index: number): number {
  return countryCodes.filter((code) => (series.values[code]?.[index] ?? null) !== null).length;
}

export function findLatestCovered(
  series: Series,
  countryCodes: readonly string[],
  minCountries: number,
): Period | null {
  return (
    series.periods.findLast(
      (_, index) => countCovered(series, countryCodes, index) >= minCountries,
    ) ?? null
  );
}

export function findReferenceYear(series: Series, countryCodes: readonly string[]): Period | null {
  return findLatestCovered(series, countryCodes, countryCodes.length * MIN_COVERAGE);
}

export function subtract(value: SeriesValue, base: SeriesValue): SeriesValue {
  const precision = 1e9;
  return value === null || base === null
    ? null
    : Math.round((value - base) * precision) / precision;
}
