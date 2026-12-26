import { getYearEarlier, shiftQuarters, shiftYears, type Period, type PeriodSpan } from './periods';
import { isAtFloor, isOutput, isSparse, roundUpToFull } from './lens';
import {
  findLatestCovered,
  findReferenceYear,
  getBreaksAfter,
  getLatest,
  getValueIn,
  hasEuroAreaValue,
  isSameSurvey,
  subtract,
  WORLD_CODE,
} from './series';
import type {
  ChangeWindow,
  Indicator,
  IndicatorLens,
  PeriodValue,
  Series,
  SeriesValue,
  ValueStyle,
} from './types';

export type OutputState = 'producing' | 'none' | 'started' | 'stopped';

export interface OutputFigure {
  state: OutputState;
  worldShare: number | null;
}

export interface Measurement {
  value: number;
  period: Period;
  basePeriod: Period | null;
  estimatedPeriods: Period[];
  breakPeriods: Period[];
  flooredPeriods: Period[];
  isEuroArea: boolean;
  output: OutputFigure | null;
}

export type Figure = Pick<Measurement, 'value' | 'output'>;

export type EstimateMarks = Pick<Measurement, 'estimatedPeriods'>;

export type FloorMarks = Pick<Measurement, 'flooredPeriods'>;

export interface MeasurePlan {
  span: PeriodSpan;
  measure: (code: string) => Measurement | null;
}

type MeasureIn = (code: string, period: Period, basePeriod: Period | null) => Measurement | null;

const QUARTERS_SHOWN = 4;
const MIN_COUNTRIES_IN_NEWEST_QUARTER = 5;
const MIN_COUNTRIES_IN_NEWEST_YEAR = 25;
const BASE_TOLERANCE_YEARS: Readonly<Record<ChangeWindow, number>> = { 1: 0, 3: 1, 5: 1, 10: 2 };

export function isEstimate({ estimatedPeriods }: EstimateMarks): boolean {
  return estimatedPeriods.length > 0;
}

export function producesNone({ output }: Measurement): boolean {
  return output?.state === 'none';
}

export function hasStarted({ output }: Measurement): boolean {
  return output?.state === 'started';
}

export function isBelowFloor({ basePeriod, flooredPeriods }: Measurement): boolean {
  return basePeriod === null && flooredPeriods.length > 0;
}

export function hasFlooredEnd({ basePeriod, flooredPeriods }: Measurement): boolean {
  return basePeriod !== null && flooredPeriods.length > 0;
}

export function hidesChange({ flooredPeriods }: FloorMarks): boolean {
  return flooredPeriods.length === 2;
}

export function isRanked(measurement: Measurement): boolean {
  return (
    !isEstimate(measurement) &&
    !producesNone(measurement) &&
    !hasStarted(measurement) &&
    !hasFlooredEnd(measurement)
  );
}

export function dropEuroAreaRepeats(measurements: Iterable<Measurement>): Measurement[] {
  const seen = new Set<number>();
  return [...measurements].filter(({ isEuroArea, value }) => {
    if (!isEuroArea) return true;
    const isRepeat = seen.has(value);
    seen.add(value);
    return !isRepeat;
  });
}

export function getScaleValue(measurement: Measurement): number {
  const { value, output } = measurement;
  return isBelowFloor(measurement) ? -Infinity : (output?.worldShare ?? value);
}

export function compareOutput(latest: number, base: number): Figure {
  if (base === 0) {
    return latest === 0
      ? { value: 0, output: { state: 'none', worldShare: null } }
      : { value: Infinity, output: { state: 'started', worldShare: null } };
  }
  const state = latest === 0 ? 'stopped' : 'producing';
  return { value: ((latest - base) / base) * 100, output: { state, worldShare: null } };
}

function measureOutput(series: Series, latest: PeriodValue, base: PeriodValue | null): Figure | null {
  if (latest.value === null) return null;
  if (base) return base.value === null ? null : compareOutput(latest.value, base.value);
  const world = getValueIn(series, WORLD_CODE, latest.period).value;
  if (!world) return null;
  const state = latest.value === 0 ? 'none' : 'producing';
  return { value: latest.value, output: { state, worldShare: (latest.value / world) * 100 } };
}

export function compareRates(
  latest: SeriesValue,
  base: SeriesValue,
  style: ValueStyle,
): SeriesValue {
  const difference = subtract(latest, base);
  if (style !== 'percent-change' || difference === null) return difference;
  return base ? (difference / base) * 100 : null;
}

function measureRate(
  { indicator, valueStyle }: IndicatorLens,
  latest: PeriodValue,
  base: PeriodValue | null,
): Figure | null {
  const value = base
    ? compareRates(latest.value, base.value, valueStyle)
    : roundUpToFull(indicator, latest.value);
  return value === null ? null : { value, output: null };
}

function createMeasureIn(series: Series, lens: IndicatorLens): MeasureIn {
  const { indicator } = lens;
  return (code, period, basePeriod) => {
    const latest = getValueIn(series, code, period);
    const base = basePeriod === null ? null : getValueIn(series, code, basePeriod);
    const figure = isOutput(indicator)
      ? measureOutput(series, latest, base)
      : measureRate(lens, latest, base);
    if (figure === null) return null;
    const entries = base === null ? [latest] : [base, latest];
    return {
      ...figure,
      period,
      basePeriod,
      estimatedPeriods: entries.filter((entry) => entry.isEstimate).map((entry) => entry.period),
      breakPeriods: basePeriod === null ? [] : getBreaksAfter(series, code, basePeriod, period),
      flooredPeriods: entries
        .filter((entry) => isAtFloor(indicator, entry.value))
        .map((entry) => entry.period),
      isEuroArea: hasEuroAreaValue(series, code, period),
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

function listBaseYears(year: Period, windowYears: ChangeWindow, tolerance: number): Period[] {
  const target = shiftYears(year, -windowYears);
  const distances = Array.from({ length: tolerance }, (_, index) => index + 1);
  return [
    target,
    ...distances.flatMap((distance) => [
      shiftYears(target, -distance),
      shiftYears(target, distance),
    ]),
  ];
}

export function findBaseYear(
  series: Series,
  code: string,
  year: Period,
  windowYears: ChangeWindow,
): Period | null {
  const tolerance = hasEuroAreaValue(series, code, year) ? 0 : BASE_TOLERANCE_YEARS[windowYears];
  return (
    listBaseYears(year, windowYears, tolerance).find((candidate) =>
      hasValueIn(series, code, candidate),
    ) ?? null
  );
}

export function findChangeBase(
  indicator: Indicator,
  series: Series,
  code: string,
  year: Period,
  windowYears: ChangeWindow,
): Period | null {
  return isSparse(indicator)
    ? findBaseYear(series, code, year, windowYears)
    : shiftYears(year, -windowYears);
}

export function measureYear(
  lens: IndicatorLens,
  series: Series,
  code: string,
  year: Period,
): Measurement | null {
  const measureIn = createMeasureIn(series, lens);
  if (lens.windowYears === null) return measureIn(code, year, null);
  const base = findChangeBase(lens.indicator, series, code, year, lens.windowYears);
  return base === null ? null : measureIn(code, year, base);
}

export function getFigureSpan({ timing }: Indicator, year: Period): PeriodSpan {
  const spanYears = timing.type === 'sparse' ? timing.spanYears : 1;
  return { from: shiftYears(year, 1 - spanYears), to: year };
}

export function measureLatest(
  lens: IndicatorLens,
  series: Series,
  code: string,
  { from, to }: PeriodSpan,
): Measurement | null {
  const latest = getLatest(series, code, from, to);
  return latest && measureYear(lens, series, code, latest.period);
}

export function findSparseYear(series: Series, countryCodes: readonly string[]): Period | null {
  return findLatestCovered(series, countryCodes, MIN_COUNTRIES_IN_NEWEST_YEAR);
}

export function findNewestYear(series: Series, countryCodes: readonly string[]): Period | null {
  return findLatestCovered(series, countryCodes, 1);
}

function planSparse(
  lens: IndicatorLens,
  series: Series,
  countryCodes: readonly string[],
  chosenYear: Period | null,
): MeasurePlan | null {
  const newest = chosenYear ?? findNewestYear(series, countryCodes);
  const reference = findSparseYear(series, countryCodes);
  if (newest === null || reference === null) return null;
  const { from } = getFigureSpan(lens.indicator, newest < reference ? newest : reference);
  const span: PeriodSpan = { from, to: newest };
  return { span, measure: (code) => measureLatest(lens, series, code, span) };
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
    ? planSparse(lens, series, countryCodes, chosenYear)
    : planYear(lens, series, countryCodes, chosenYear);
}
