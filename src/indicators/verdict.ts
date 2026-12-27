import { getBandIndex } from './bands';
import {
  hidesChange,
  measureYear,
  type EstimateMarks,
  type Figure,
  type FloorMarks,
  type Measurement,
} from './measurements';
import { getYear, type Period } from './periods';
import type { ChangeWindow, Indicator, IndicatorLens, Series } from './types';

export type JudgedVerdict = 'improving' | 'slowing' | 'steady' | 'worsening';

export type UnjudgedVerdict = 'rising' | 'steady' | 'falling';

export type Verdict = JudgedVerdict | UnjudgedVerdict;

export interface DatedChange extends Figure, EstimateMarks, FloorMarks {
  period: Period;
  basePeriod: Period | null;
}

export interface ChangeSpan {
  from: Period;
  to: Period;
}

export interface JudgedSpan {
  span: ChangeSpan;
  verdict: Verdict | null;
}

export function hasKnownPace({ flooredPeriods }: DatedChange): boolean {
  return flooredPeriods.length === 0;
}

export function countChangeYears({ period, basePeriod }: DatedChange): number {
  return basePeriod === null ? 0 : getYear(period) - getYear(basePeriod);
}

export function getPace(change: DatedChange): number {
  return change.value / countChangeYears(change);
}

export function isInMiddleBand(value: number, thresholds: readonly number[]): boolean {
  return getBandIndex(value, thresholds) === thresholds.length / 2;
}

export function judgeChange(
  { change }: Indicator,
  windowYears: ChangeWindow,
  now: DatedChange | null,
  before: DatedChange | null,
): Verdict | null {
  const thresholds = change.thresholds[windowYears];
  if (!thresholds || now === null || now.output?.state === 'none' || hidesChange(now)) {
    return null;
  }
  if (isInMiddleBand(now.value, thresholds)) return 'steady';
  const isUp = getBandIndex(now.value, thresholds) > thresholds.length / 2;
  if (change.goodDirection === null) return isUp ? 'rising' : 'falling';
  if (isUp !== (change.goodDirection === 'up')) return 'worsening';
  if (before === null || !hasKnownPace(now) || !hasKnownPace(before)) return 'improving';
  const sign = isUp ? 1 : -1;
  const paceBefore = getPace(before) * sign;
  return paceBefore > 0 && getPace(now) * sign < paceBefore / 2 ? 'slowing' : 'improving';
}

export function judgeMeasurement(
  lens: IndicatorLens,
  series: Series,
  code: string,
  change: Measurement | null,
): Verdict | null {
  const { indicator, windowYears } = lens;
  if (windowYears === null || change === null || change.basePeriod === null) return null;
  const before = measureYear(lens, series, code, change.basePeriod);
  return judgeChange(indicator, windowYears, change, before);
}
