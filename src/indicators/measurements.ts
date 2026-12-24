import { isQuarterly } from './measures';
import { getPeriodLabel, getYearEarlier, shiftQuarters, shiftYears, type Period } from './periods';
import { findLatestCovered, findReferenceYear, getHistory, getValueIn, subtract } from './series';
import type { IndicatorMeasure, QuarterlyMeasure, Series } from './types';

export interface Measurement {
  value: number;
  period: Period;
  basePeriod: Period | null;
  estimatedPeriods: Period[];
}

export interface MeasurePlan {
  latestPeriod: Period;
  label: string;
  measure: (code: string) => Measurement | null;
}

const MIN_COUNTRIES_IN_NEWEST_QUARTER = 5;
const WINDOW_QUARTERS = 4;

function measureIn(
  series: Series,
  code: string,
  period: Period,
  basePeriod: Period | null,
): Measurement | null {
  const latest = getValueIn(series, code, period);
  const base = basePeriod === null ? null : getValueIn(series, code, basePeriod);
  const value = base ? subtract(latest.value, base.value) : latest.value;
  if (value === null) return null;
  const estimated = [base, latest].filter((entry) => entry?.isEstimate);
  return {
    value,
    period,
    basePeriod,
    estimatedPeriods: estimated.flatMap((entry) => (entry ? [entry.period] : [])),
  };
}

function planQuarters(
  measure: QuarterlyMeasure,
  series: Series,
  countryCodes: readonly string[],
): MeasurePlan | null {
  const newest = findLatestCovered(series, countryCodes, MIN_COUNTRIES_IN_NEWEST_QUARTER);
  if (newest === null) return null;
  const oldest = shiftQuarters(newest, 1 - WINDOW_QUARTERS);
  return {
    latestPeriod: newest,
    label: `latest quarter, ${getPeriodLabel(oldest)} to ${getPeriodLabel(newest)}`,
    measure: (code) => {
      const latest = getHistory(series, code).findLast(
        ({ period, value }) => value !== null && period >= oldest && period <= newest,
      );
      if (!latest) return null;
      const base = measure.type === 'quarter-change' ? getYearEarlier(latest.period) : null;
      return measureIn(series, code, latest.period, base);
    },
  };
}

export function planMeasure(
  measure: IndicatorMeasure,
  series: Series,
  countryCodes: readonly string[],
): MeasurePlan | null {
  if (isQuarterly(measure)) return planQuarters(measure, series, countryCodes);
  const year = findReferenceYear(series, countryCodes);
  if (year === null) return null;
  const base = measure.type === 'change' ? shiftYears(year, -measure.spanYears) : null;
  return {
    latestPeriod: year,
    label: base === null ? year : `${base} → ${year}`,
    measure: (code) => measureIn(series, code, year, base),
  };
}
