import { CHANGE_WINDOWS } from './lens';
import { findNewestYear } from './measurements';
import { getYear } from './periods';
import { findFirstCoveredYear, findReferenceYear } from './series';
import type { ChangeWindow, Indicator, Series } from './types';

export interface YearRange {
  first: number;
  last: number;
}

export interface Coverage {
  years: YearRange | null;
  windows: readonly ChangeWindow[];
}

function getYears(
  { timing }: Indicator,
  series: Series,
  countryCodes: readonly string[],
): YearRange | null {
  if (timing.type === 'quarterly') return null;
  const isSparse = timing.type === 'sparse';
  const first = isSparse ? series.periods[0] : findFirstCoveredYear(series, countryCodes);
  const last = isSparse
    ? findNewestYear(series, countryCodes)
    : findReferenceYear(series, countryCodes);
  if (first === null || last === null) return null;
  return { first: getYear(first) + (isSparse ? timing.spanYears - 1 : 0), last: getYear(last) };
}

export function getCoverage(
  indicator: Indicator,
  series: Series,
  countryCodes: readonly string[],
): Coverage {
  const years = getYears(indicator, series, countryCodes);
  const windows = CHANGE_WINDOWS.filter(
    (window) =>
      indicator.change.thresholds[window] !== undefined &&
      (years === null || years.first + window <= years.last),
  );
  return { years, windows };
}
