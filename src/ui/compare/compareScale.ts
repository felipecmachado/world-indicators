import type { Period, PeriodValue } from '../../indicators';
import {
  getValueRange,
  listLabelledYears,
  pickGridValues,
  type ChartPoint,
  type DrawnPoint,
} from '../chart/chartScale';

export interface ChartArea {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ComparedHistory {
  iso3: string;
  name: string;
  color: string;
  history: readonly PeriodValue[];
}

export interface ComparedLine {
  iso3: string;
  name: string;
  color: string;
  points: ChartPoint[];
  end: DrawnPoint;
  labelY: number;
}

export interface CompareGridLine {
  value: number;
  y: number;
}

export interface CompareYear {
  period: Period;
  x: number;
}

export interface CompareChart {
  lines: ComparedLine[];
  gridLines: CompareGridLine[];
  years: CompareYear[];
  chosenIndex: number | null;
  chosenX: number | null;
  labelGap: number;
  highest: number;
  periods: Period[];
}

export const LABEL_GAP = 17;
const YEAR_LABEL_GAP = 38;

const LINE_REACH = 14;

function isKnown({ value }: PeriodValue): boolean {
  return value !== null;
}

function isDrawn(point: ChartPoint): point is ChartPoint & DrawnPoint {
  return point.y !== null;
}

export function getLabelGap(count: number, top: number, bottom: number): number {
  return count < 2 ? LABEL_GAP : Math.min(LABEL_GAP, (bottom - top) / (count - 1));
}

export function spreadLabels(
  wanted: readonly number[],
  top: number,
  bottom: number,
  gap: number,
): number[] {
  const order = wanted.map((_, index) => index).sort((a, b) => wanted[a] - wanted[b]);
  const placed = [...wanted];
  let lowest = top;
  for (const index of order) {
    placed[index] = Math.max(placed[index], lowest);
    lowest = placed[index] + gap;
  }
  let highest = bottom;
  for (const index of order.toReversed()) {
    placed[index] = Math.min(placed[index], highest);
    highest = placed[index] - gap;
  }
  return placed;
}

export function buildCompareChart(
  histories: readonly ComparedHistory[],
  chosenYear: Period | null,
  area: ChartArea,
): CompareChart | null {
  const known = histories.filter(({ history }) => history.some(isKnown));
  if (known.length === 0) return null;

  const { left, right, top, bottom } = area;
  const lastIndex = Math.max(...known.map(({ history }) => history.findLastIndex(isKnown)));
  const periods = known[0].history.slice(0, lastIndex + 1).map(({ period }) => period);
  const range = getValueRange(known.flatMap(({ history }) => history.map(({ value }) => value)));
  const [min, max] = range;
  const xOf = (index: number) => left + (lastIndex === 0 ? 1 : index / lastIndex) * (right - left);
  const yOf = (value: number) => bottom - ((value - min) / (max - min)) * (bottom - top);
  const chosenIndex =
    chosenYear !== null && periods.includes(chosenYear) ? periods.indexOf(chosenYear) : null;

  const lines = known.flatMap(({ iso3, name, color, history }): ComparedLine[] => {
    const points = history.slice(0, lastIndex + 1).map((entry, index): ChartPoint => ({
      ...entry,
      x: xOf(index),
      y: entry.value === null ? null : yOf(entry.value),
    }));
    const end = points.findLast(isDrawn);
    return end ? [{ iso3, name, color, points, end, labelY: end.y }] : [];
  });
  const labelGap = getLabelGap(lines.length, top, bottom);
  const labels = spreadLabels(lines.map(({ labelY }) => labelY), top, bottom, labelGap);

  return {
    lines: lines.map((line, index) => ({ ...line, labelY: labels[index] })),
    gridLines: pickGridValues(range).map((value) => ({ value, y: yOf(value) })),
    years: listLabelledYears(periods)
      .filter((index) => index === lastIndex || right - xOf(index) >= YEAR_LABEL_GAP)
      .map((index) => ({ period: periods[index], x: xOf(index) })),
    chosenIndex,
    chosenX: chosenIndex === null ? null : xOf(chosenIndex),
    labelGap,
    highest: max,
    periods,
  };
}

export function findYearIndex(x: number, { left, right }: ChartArea, count: number): number | null {
  if (x > right + LINE_REACH) return null;
  const share = Math.min(1, Math.max(0, (x - left) / (right - left)));
  return Math.round(share * (count - 1));
}

function getHeightAt(points: readonly ChartPoint[], x: number): number | null {
  const drawn = points.filter(isDrawn);
  const before = drawn.findLast((point) => point.x <= x);
  const after = drawn.find((point) => point.x >= x);
  if (!before || !after) return null;
  const share = after.x === before.x ? 0 : (x - before.x) / (after.x - before.x);
  return before.y + share * (after.y - before.y);
}

export function findLineAt(
  { lines, labelGap }: CompareChart,
  { right }: ChartArea,
  x: number,
  y: number,
): ComparedLine | null {
  const isOnLabels = x > right + LINE_REACH;
  const reach = isOnLabels ? labelGap / 2 : LINE_REACH;
  const distances = lines.map((line) => {
    const lineY = isOnLabels ? line.labelY : getHeightAt(line.points, Math.min(x, right));
    return lineY === null ? Infinity : Math.abs(lineY - y);
  });
  const nearest = Math.min(...distances);
  return nearest <= reach ? lines[distances.indexOf(nearest)] : null;
}
