import {
  comparePeriods,
  getYear,
  type ChangeSpan,
  type CountryHistory,
  type Period,
  type PeriodValue,
  type SeriesValue,
} from '../../indicators';
import type { PlotPoint, PlotSpan } from './linePath';

export interface ChartArea {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ChartPoint extends PeriodValue, PlotPoint {}

export interface ValueAxis {
  low: number;
  high: number;
  ticks: number[];
}

export interface GridLine {
  value: number;
  y: number;
}

export interface AxisTick {
  text: string;
  x: number;
}

export interface Chart {
  country: PeriodValue[];
  world: PeriodValue[];
  axis: ValueAxis;
  highest: number;
  periods: Period[];
}

export type ListTicks = (periods: readonly Period[], area: ChartArea) => AxisTick[];

type Range = [min: number, max: number];

interface NiceStep {
  size: number;
  penalty: number;
}

interface RatedAxis extends ValueAxis {
  rating: number;
}

export const AXIS_HEIGHT = 26;
export const PLOT_TOP = 10;
export const BAND_TOP = 24;

const NICE_STEPS: readonly NiceStep[] = [
  { size: 1, penalty: 0 },
  { size: 2, penalty: 0 },
  { size: 2.5, penalty: 0.2 },
  { size: 5, penalty: 0 },
];
const MIN_STEPS = 3;
const MAX_STEPS = 4;
const TICK_AT_BOTTOM = 0.12;
const ZERO_AT_BOTTOM = 0.05;
const ROUNDING = 1e-9;
const FLAT_RANGE_PADDING = 0.5;
const YEAR_STEPS = [5, 10, 20];
const YEAR_LABEL_GAP = 38;
const MAX_YEARLY_LABELS = 5;

function isKnown(value: SeriesValue): value is number {
  return value !== null;
}

function trimToKnown(entries: PeriodValue[], last: Period): PeriodValue[] {
  return entries.filter(({ period }) => period <= last);
}

export function getValueRange(values: readonly SeriesValue[]): Range {
  const known = values.filter(isKnown);
  const min = Math.min(...known);
  const max = Math.max(...known);
  if (min === 0 && max === 0) return [0, 1];
  return min === max ? [min - FLAT_RANGE_PADDING, max + FLAT_RANGE_PADDING] : [min, max];
}

function multiply(step: number, count: number): number {
  return Number((step * count).toPrecision(12));
}

function rateAxis([min, max]: Range, step: number, low: number, high: number): RatedAxis {
  const first = Math.ceil(low - ROUNDING);
  const count = Math.floor(high + ROUNDING) - first + 1;
  const isTickAtBottom = first === low;
  return {
    low: multiply(step, low),
    high: multiply(step, high),
    ticks: Array.from({ length: Math.max(0, count) }, (_, index) => multiply(step, first + index)),
    rating:
      (max - min) / ((high - low) * step) +
      (isTickAtBottom ? TICK_AT_BOTTOM : 0) +
      (low === 0 ? ZERO_AT_BOTTOM : 0),
  };
}

function listAxes(range: Range, step: number): RatedAxis[] {
  const [min, max] = range.map((value) => value / step);
  const lows = new Set([Math.floor(min + ROUNDING), Math.floor(min * 2 + ROUNDING) / 2]);
  const highs = new Set([Math.ceil(max - ROUNDING), Math.ceil(max * 2 - ROUNDING) / 2]);
  return [...lows].flatMap((low) => [...highs].map((high) => rateAxis(range, step, low, high)));
}

export function pickValueAxis(range: Range): ValueAxis {
  const magnitude = Math.floor(Math.log10(range[1] - range[0]));
  const rated = [magnitude - 1, magnitude]
    .flatMap((power) =>
      NICE_STEPS.flatMap(({ size, penalty }) =>
        listAxes(range, multiply(size, 10 ** power)).map((axis) => ({
          ...axis,
          rating: axis.rating - penalty,
        })),
      ),
    )
    .filter(({ ticks }) => ticks.length > MIN_STEPS && ticks.length <= MAX_STEPS + 1)
    .toSorted((a, b) => b.rating - a.rating);
  const [{ low, high, ticks }] = rated;
  return { low, high, ticks };
}

export function getX(index: number, count: number, { left, right }: ChartArea): number {
  return left + (count > 1 ? index / (count - 1) : 1) * (right - left);
}

export function getY(value: number, { low, high }: ValueAxis, { top, bottom }: ChartArea): number {
  return bottom - ((value - low) / (high - low)) * (bottom - top);
}

export function findNearestIndex(x: number, { left, right }: ChartArea, count: number): number {
  const share = Math.min(1, Math.max(0, (x - left) / (right - left)));
  return Math.round(share * (count - 1));
}

export function placePoints(
  entries: readonly PeriodValue[],
  axis: ValueAxis,
  area: ChartArea,
  count: number,
): ChartPoint[] {
  return entries.map((entry, index) => ({
    ...entry,
    x: getX(index, count, area),
    y: entry.value === null ? null : getY(entry.value, axis, area),
  }));
}

export function placeGridLines(axis: ValueAxis, area: ChartArea): GridLine[] {
  return axis.ticks.map((value) => ({ value, y: getY(value, axis, area) }));
}

export function placeSpan(
  { from, to }: ChangeSpan,
  periods: readonly Period[],
  area: ChartArea,
): PlotSpan | null {
  const [first, last] = [periods.indexOf(from), periods.indexOf(to)];
  if (first === -1 || last === -1) return null;
  return { from: getX(first, periods.length, area), to: getX(last, periods.length, area) };
}

export const listYearTicks: ListTicks = (periods, area) => {
  const last = periods.length - 1;
  const xOf = (index: number) => getX(index, periods.length, area);
  const yearWidth = last === 0 ? Infinity : (area.right - area.left) / last;
  const step =
    YEAR_STEPS.find((years) => years * yearWidth >= YEAR_LABEL_GAP) ?? YEAR_STEPS[YEAR_STEPS.length - 1];
  const round = periods.flatMap((period, index) => (getYear(period) % step === 0 ? [index] : []));
  const ticks = round.length > 0 ? round : [0];
  const lastTick = ticks[ticks.length - 1];
  const hasRoom = xOf(last) - xOf(lastTick) >= YEAR_LABEL_GAP;
  return (lastTick !== last && hasRoom ? [...ticks, last] : ticks).map((index) => ({
    text: `${getYear(periods[index])}`,
    x: xOf(index),
  }));
};

export const listQuarterTicks: ListTicks = (quarters, area) => {
  const starts = quarters.flatMap((quarter, index) => (quarter.endsWith('Q1') ? [index] : []));
  const step = starts.length > MAX_YEARLY_LABELS ? 2 : 1;
  return starts
    .filter((_, order) => order % step === 0)
    .map((index) => ({
      text: `${getYear(quarters[index])}`,
      x: getX(index, quarters.length, area),
    }));
};

export function plotHistory(history: CountryHistory): Chart | null {
  const knownPeriods = [...history.country, ...history.world]
    .filter(({ value }) => isKnown(value))
    .map(({ period }) => period);
  if (knownPeriods.length === 0) return null;

  const lastPeriod = knownPeriods.sort(comparePeriods)[knownPeriods.length - 1];
  const country = trimToKnown(history.country, lastPeriod);
  const world = trimToKnown(history.world, lastPeriod);
  const range = getValueRange([...country, ...world].map(({ value }) => value));
  return {
    country,
    world,
    axis: pickValueAxis(range),
    highest: range[1],
    periods: country.map(({ period }) => period),
  };
}

export function buildChart(history: CountryHistory): Chart | null {
  return history.country.some(({ value }) => isKnown(value)) ? plotHistory(history) : null;
}
