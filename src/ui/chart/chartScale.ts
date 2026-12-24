import {
  comparePeriods,
  getYear,
  type CountryHistory,
  type Period,
  type PeriodValue,
  type SeriesValue,
} from '../../indicators';

export interface ChartPoint extends PeriodValue {
  x: number;
  y: number | null;
}

export interface GridLine {
  value: number;
  y: number;
  labelY: number;
}

export interface Chart {
  country: ChartPoint[];
  world: ChartPoint[];
  gridLines: GridLine[];
  periods: Period[];
}

export type LabelAnchor = 'start' | 'middle' | 'end';

export interface AxisLabel {
  text: string;
  x: number;
  anchor: LabelAnchor;
}

type Range = [min: number, max: number];

export const CHART_WIDTH = 560;
export const CHART_HEIGHT = 200;
export const PLOT_LEFT = 6;
export const PLOT_RIGHT = 554;
export const PLOT_TOP = 6;
export const PLOT_BOTTOM = 164;

const LABEL_WIDTH = 70;
const LABEL_HEIGHT = 16;
const LABEL_ABOVE = -6;
const LABEL_BELOW = 19;
const LOWEST_LABEL = PLOT_BOTTOM + 8;

const NICE_STEPS = [5, 2.5, 2, 1];
const FLAT_RANGE_PADDING = 0.5;
const MIN_YEARS_BEFORE_LAST = 3;
const MAX_YEARLY_LABELS = 5;
const HALF_YEAR_LABEL = 20;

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

export function pickGridValues([min, max]: Range): [number, number] {
  let magnitude = 10 ** Math.ceil(Math.log10(max - min));
  for (;;) {
    for (const step of NICE_STEPS.map((nice) => nice * magnitude)) {
      const first = Math.ceil(min / step);
      const last = Math.floor(max / step);
      if (last > first) return [first * step, last * step];
    }
    magnitude /= 10;
  }
}

export function getX(index: number, count: number): number {
  const share = count > 1 ? index / (count - 1) : 1;
  return PLOT_LEFT + share * (PLOT_RIGHT - PLOT_LEFT);
}

export function getY(value: number, [min, max]: Range): number {
  return PLOT_BOTTOM - ((value - min) / (max - min)) * (PLOT_BOTTOM - PLOT_TOP);
}

export function findNearestIndex(share: number, count: number): number {
  const plotShare = (share * CHART_WIDTH - PLOT_LEFT) / (PLOT_RIGHT - PLOT_LEFT);
  return Math.min(count - 1, Math.max(0, Math.round(plotShare * (count - 1))));
}

export function placeGridLabel(y: number, points: readonly ChartPoint[]): number {
  const countCovered = (baseline: number) =>
    points.filter(
      (point) =>
        point.y !== null &&
        point.x <= PLOT_LEFT + LABEL_WIDTH &&
        point.y >= baseline - LABEL_HEIGHT &&
        point.y <= baseline,
    ).length;
  const above = y + LABEL_ABOVE;
  const below = y + LABEL_BELOW;
  if (above - LABEL_HEIGHT < 0) return below;
  if (below > LOWEST_LABEL) return above;
  return countCovered(below) < countCovered(above) ? below : above;
}

function isDrawn(point: ChartPoint | undefined): boolean {
  return point !== undefined && point.y !== null;
}

export function findLonePoints(points: readonly ChartPoint[]): ChartPoint[] {
  return points.filter(
    (point, index) =>
      isDrawn(point) && !isDrawn(points[index - 1]) && !isDrawn(points[index + 1]),
  );
}

export function buildLinePath(points: readonly ChartPoint[]): string {
  return points
    .map(({ x, y }, index) => {
      if (y === null) return '';
      const isStart = !isDrawn(points[index - 1]);
      const isAlone = isStart && !isDrawn(points[index + 1]);
      const position = `${x.toFixed(1)} ${y.toFixed(1)}`;
      if (isAlone) return `M${position}h0`;
      return `${isStart ? 'M' : 'L'}${position}`;
    })
    .join('');
}

function getAnchor(x: number): LabelAnchor {
  if (x < PLOT_LEFT + HALF_YEAR_LABEL) return 'start';
  return x > PLOT_RIGHT - HALF_YEAR_LABEL ? 'end' : 'middle';
}

function placeLabels(indexes: readonly number[], periods: readonly Period[]): AxisLabel[] {
  return indexes.map((index) => {
    const x = getX(index, periods.length);
    return { text: `${getYear(periods[index])}`, x, anchor: getAnchor(x) };
  });
}

export function listLabelledYears(years: readonly Period[]): number[] {
  const first = getYear(years[0]);
  const last = getYear(years[years.length - 1]);
  return years.flatMap((period, index) => {
    const year = getYear(period);
    const isDecade = year % 10 === 0 && last - year >= MIN_YEARS_BEFORE_LAST;
    return year === first || year === last || isDecade ? [index] : [];
  });
}

export function getYearLabels(years: readonly Period[]): AxisLabel[] {
  return placeLabels(listLabelledYears(years), years);
}

export function getQuarterLabels(quarters: readonly Period[]): AxisLabel[] {
  const starts = quarters.flatMap((quarter, index) => (quarter.endsWith('Q1') ? [index] : []));
  const step = starts.length > MAX_YEARLY_LABELS ? 2 : 1;
  return placeLabels(
    starts.filter((_, order) => order % step === 0),
    quarters,
  );
}

export function buildChart(history: CountryHistory): Chart | null {
  if (!history.country.some(({ value }) => isKnown(value))) return null;

  const knownPeriods = [...history.country, ...history.world]
    .filter(({ value }) => isKnown(value))
    .map(({ period }) => period);
  const lastPeriod = knownPeriods.sort(comparePeriods)[knownPeriods.length - 1];
  const country = trimToKnown(history.country, lastPeriod);
  const world = trimToKnown(history.world, lastPeriod);
  const range = getValueRange([...country, ...world].map(({ value }) => value));
  const place = (entry: PeriodValue, index: number): ChartPoint => ({
    ...entry,
    x: getX(index, country.length),
    y: entry.value === null ? null : getY(entry.value, range),
  });

  const countryPoints = country.map(place);
  const worldPoints = world.map(place);
  const allPoints = [...countryPoints, ...worldPoints];

  return {
    country: countryPoints,
    world: worldPoints,
    gridLines: pickGridValues(range).map((value) => {
      const y = getY(value, range);
      return { value, y, labelY: placeGridLabel(y, allPoints) };
    }),
    periods: country.map(({ period }) => period),
  };
}
