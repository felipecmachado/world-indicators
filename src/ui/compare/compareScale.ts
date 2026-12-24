import type { Period, PeriodValue } from '../../indicators';
import {
  getValueRange,
  listLabelledYears,
  pickGridValues,
  type ChartPoint,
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
  chosen: ChartPoint | null;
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
  chosenX: number | null;
  first: Period;
  last: Period;
}

export const LABEL_GAP = 17;

function isKnown({ value }: PeriodValue): boolean {
  return value !== null;
}

export function spreadLabels(wanted: readonly number[], top: number, bottom: number): number[] {
  const order = wanted.map((_, index) => index).sort((a, b) => wanted[a] - wanted[b]);
  const placed = [...wanted];
  let lowest = top;
  for (const index of order) {
    placed[index] = Math.max(placed[index], lowest);
    lowest = placed[index] + LABEL_GAP;
  }
  let highest = bottom;
  for (const index of order.toReversed()) {
    placed[index] = Math.min(placed[index], highest);
    highest = placed[index] - LABEL_GAP;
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
  const chosenIndex = chosenYear === null ? -1 : periods.indexOf(chosenYear);

  const lines = known.map(({ iso3, name, color, history }): ComparedLine => {
    const points = history.slice(0, lastIndex + 1).map((entry, index): ChartPoint => ({
      ...entry,
      x: xOf(index),
      y: entry.value === null ? null : yOf(entry.value),
    }));
    const end = points.findLast(({ y }) => y !== null);
    return { iso3, name, color, points, chosen: points[chosenIndex] ?? null, labelY: end?.y ?? bottom };
  });
  const labels = spreadLabels(lines.map(({ labelY }) => labelY), top, bottom);

  return {
    lines: lines.map((line, index) => ({ ...line, labelY: labels[index] })),
    gridLines: pickGridValues(range).map((value) => ({ value, y: yOf(value) })),
    years: listLabelledYears(periods).map((index) => ({ period: periods[index], x: xOf(index) })),
    chosenX: chosenIndex === -1 ? null : xOf(chosenIndex),
    first: periods[0],
    last: periods[lastIndex],
  };
}
