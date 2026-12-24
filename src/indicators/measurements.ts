import { isQuarterly } from './measures';
import { getYearEarlier, shiftQuarters, shiftYears, type Period, type PeriodSpan } from './periods';
import {
  findLatestCovered,
  findReferenceYear,
  getBreaksAfter,
  getValueIn,
  isSameSurvey,
  subtract,
} from './series';
import type { IndicatorMeasure, QuarterlyMeasure, Series } from './types';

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
    breakPeriods: basePeriod === null ? [] : getBreaksAfter(series, code, basePeriod, period),
  };
}

function measureQuarter(
  measure: QuarterlyMeasure,
  series: Series,
  code: string,
  quarter: Period,
): Measurement | null {
  if (measure.type === 'latest-quarter') return measureIn(series, code, quarter, null);
  const base = getYearEarlier(quarter);
  return isSameSurvey(series, code, base, quarter) ? measureIn(series, code, quarter, base) : null;
}

function planQuarters(
  measure: QuarterlyMeasure,
  series: Series,
  countryCodes: readonly string[],
): MeasurePlan | null {
  const newest = findLatestCovered(series, countryCodes, MIN_COUNTRIES_IN_NEWEST_QUARTER);
  if (newest === null) return null;
  const quarters = Array.from({ length: WINDOW_QUARTERS }, (_, index) =>
    shiftQuarters(newest, -index),
  );
  return {
    span: { from: quarters[WINDOW_QUARTERS - 1], to: newest },
    measure: (code) => {
      for (const quarter of quarters) {
        const measurement = measureQuarter(measure, series, code, quarter);
        if (measurement) return measurement;
      }
      return null;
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
    span: { from: base, to: year },
    measure: (code) => measureIn(series, code, year, base),
  };
}
