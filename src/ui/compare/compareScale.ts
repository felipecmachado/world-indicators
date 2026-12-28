import {
  isQuarter,
  type ChangeSpan,
  type JudgedSpan,
  type Period,
  type PeriodValue,
} from '../../indicators';
import type { ChartBand } from '../chart/ChartAxes';
import {
  AXIS_HEIGHT,
  BAND_TOP,
  findNearestIndex,
  getValueRange,
  getX,
  listQuarterTicks,
  listYearTicks,
  pickValueAxis,
  placeGridLines,
  placePoints,
  placeSpan,
  PLOT_TOP,
  type AxisTick,
  type ChartArea,
  type ChartPoint,
  type GridLine,
  type ValueAxis,
} from '../chart/chartScale';
import { placeJudged, type JudgedPlot } from '../chart/judgedLine';
import { isDrawn, type DrawnPoint } from '../chart/linePath';
import type { ElementSize } from './useElementSize';

export interface ComparedHistory {
  iso3: string;
  name: string;
  color: string | null;
  history: readonly PeriodValue[];
  judged: JudgedSpan | null;
}

export interface ComparedLines {
  histories: ComparedHistory[];
  window: ChangeSpan | null;
  axis: ValueAxis;
  highest: number;
  periods: Period[];
}

export interface CompareRoom {
  size: ElementSize;
  gutter: number;
  labelWidth: number | null;
}

export interface ComparedLine extends Omit<ComparedHistory, 'history' | 'judged'> {
  points: ChartPoint[];
  judged: JudgedPlot | null;
  end: DrawnPoint;
  labelY: number;
  isLabelMoved: boolean;
}

export interface CompareChart {
  lines: ComparedLine[];
  area: ChartArea;
  gridLines: GridLine[];
  ticks: AxisTick[];
  band: ChartBand | null;
  chosenIndex: number | null;
  labelX: number;
  labelGap: number;
  periods: Period[];
}

interface LabelGroup {
  members: number[];
  sum: number;
  top: number;
}

export const LABEL_GAP = 17;
const LABEL_BOTTOM_SPACE = 2;
const LARGEST_NUDGE = 10;
const LABEL_SPACE = 11;
const LEADER_SPACE = 26;
const END_SPACE = 16;
const LINE_REACH = 14;

function isKnown({ value }: PeriodValue): boolean {
  return value !== null;
}

export function getLabelGap(count: number, top: number, bottom: number): number {
  return count < 2 ? LABEL_GAP : Math.min(LABEL_GAP, (bottom - top) / (count - 1));
}

function groupLabels(wanted: readonly number[], gap: number): LabelGroup[] {
  const order = wanted.map((_, index) => index).sort((a, b) => wanted[a] - wanted[b]);
  const groups: LabelGroup[] = [];
  for (const index of order) {
    let group: LabelGroup = { members: [index], sum: wanted[index], top: wanted[index] };
    for (
      let above = groups.at(-1);
      above && above.top + above.members.length * gap > group.top;
      above = groups.at(-1)
    ) {
      groups.pop();
      const members = [...above.members, ...group.members];
      const sum = above.sum + group.sum - group.members.length * above.members.length * gap;
      group = { members, sum, top: sum / members.length };
    }
    groups.push(group);
  }
  return groups;
}

export function spreadLabels(
  wanted: readonly number[],
  top: number,
  bottom: number,
  gap: number,
): number[] {
  const groups = groupLabels(wanted, gap);
  const order = groups.flatMap(({ members }) => members);
  const placed = [...wanted];
  for (const group of groups) {
    group.members.forEach((index, position) => (placed[index] = group.top + position * gap));
  }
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

export function collectLines(
  histories: readonly ComparedHistory[],
  window: ChangeSpan | null,
): ComparedLines | null {
  const known = histories.filter(({ history }) => history.some(isKnown));
  if (known.length === 0) return null;
  const [{ history: years }] = known;
  const lastIndex = Math.max(
    ...known.map(({ history }) => history.findLastIndex(isKnown)),
    years.findIndex(({ period }) => period === window?.to),
  );
  const range = getValueRange(known.flatMap(({ history }) => history.map(({ value }) => value)));
  return {
    histories: known,
    window,
    axis: pickValueAxis(range),
    highest: range[1],
    periods: years.slice(0, lastIndex + 1).map(({ period }) => period),
  };
}

export function buildCompareChart(
  { histories, window, axis, periods }: ComparedLines,
  chosenYear: Period | null,
  { size, gutter, labelWidth }: CompareRoom,
): CompareChart {
  const hasBand = window !== null && periods.includes(window.from) && periods.includes(window.to);
  const top = hasBand ? BAND_TOP : PLOT_TOP;
  const bottom = size.height - AXIS_HEIGHT;
  const place = (area: ChartArea) =>
    histories.map(({ history }) =>
      placePoints(history.slice(0, periods.length), axis, area, periods.length),
    );
  const lowestLabel = bottom - LABEL_BOTTOM_SPACE;
  const labelGap = getLabelGap(histories.length, top, lowestLabel);
  const wanted = place({ left: 0, right: 0, top, bottom }).map(
    (points) => points.findLast(isDrawn)?.y ?? bottom,
  );
  const labels = spreadLabels(wanted, top, lowestLabel, labelGap);
  const isMoved = labels.map((y, index) => Math.abs(y - wanted[index]) > LARGEST_NUDGE);
  const namedSpace = isMoved.includes(true) ? LEADER_SPACE : LABEL_SPACE;
  const labelSpace = labelWidth === null ? END_SPACE : namedSpace;
  const area: ChartArea = {
    left: gutter,
    right: size.width - (labelWidth ?? 0) - labelSpace,
    top,
    bottom,
  };
  const span = window && placeSpan(window, periods, area);
  const points = place(area);

  return {
    lines: histories.map(({ iso3, name, color, judged }, index) => ({
      iso3,
      name,
      color,
      points: points[index],
      judged: placeJudged(judged, periods, area),
      end: points[index].findLast(isDrawn) ?? { x: area.right, y: bottom },
      labelY: labels[index],
      isLabelMoved: isMoved[index],
    })),
    area,
    gridLines: placeGridLines(axis, area),
    ticks: (isQuarter(periods[0]) ? listQuarterTicks : listYearTicks)(periods, area),
    band: window && span && { years: window, span },
    chosenIndex:
      chosenYear !== null && periods.includes(chosenYear) ? periods.indexOf(chosenYear) : null,
    labelX: area.right + labelSpace,
    labelGap,
    periods,
  };
}

export function findYearIndex(x: number, area: ChartArea, count: number): number | null {
  return x > area.right + LINE_REACH ? null : findNearestIndex(x, area, count);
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
  chart: CompareChart,
  x: number,
  y: number,
  plotReach: number = Number.MAX_VALUE,
): ComparedLine | null {
  const { lines, labelGap, area, periods } = chart;
  const index = findYearIndex(x, area, periods.length);
  const yearX = index === null ? null : getX(index, periods.length, area);
  const distances = lines.map((line) => {
    const lineY = yearX === null ? line.labelY : getHeightAt(line.points, yearX);
    return lineY === null ? Infinity : Math.abs(lineY - y);
  });
  const nearest = Math.min(...distances);
  const reach = yearX === null ? labelGap / 2 : plotReach;
  return nearest <= reach ? lines[distances.indexOf(nearest)] : null;
}
