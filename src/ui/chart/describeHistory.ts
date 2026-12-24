import { ESTIMATE_LABEL, getPeriodLabel, type Period, type PeriodValue } from '../../indicators';
import type { Chart, ChartPoint } from './chartScale';

interface KnownPoint extends ChartPoint {
  value: number;
}

export type FormatSeriesValue = (value: number) => string;

function isKnown(point: ChartPoint): point is KnownPoint {
  return point.value !== null;
}

export function findLastKnown(points: readonly ChartPoint[]): ChartPoint | null {
  return points.findLast(isKnown) ?? null;
}

export function describeLine(
  name: string,
  points: readonly ChartPoint[],
  format: FormatSeriesValue,
): string {
  const known = points.filter(isKnown);
  if (known.length === 0) return `${name}: no data.`;
  const first = known[0];
  const last = known[known.length - 1];
  const peak = known.reduce((highest, point) => (point.value > highest.value ? point : highest));
  const moments = [`${format(first.value)} in ${first.period}`];
  if (peak !== first && peak !== last) {
    moments.push(`a peak of ${format(peak.value)} in ${peak.period}`);
  }
  if (last !== first) moments.push(`${format(last.value)} in ${last.period}`);
  return `${name}: ${moments.join(', ')}.`;
}

export function describeAnnualPoint(
  name: string,
  point: PeriodValue | null,
  shownPeriod: Period,
  format: FormatSeriesValue,
): string {
  if (!point || point.value === null) return `${name}: no data`;
  const value = `${name} ${format(point.value)}`;
  const dated = point.period === shownPeriod ? value : `${value} (${point.period})`;
  return point.isEstimate ? `${dated}, ${ESTIMATE_LABEL}` : dated;
}

export function describeQuarter(
  name: string,
  { period, value }: PeriodValue,
  yearEarlier: PeriodValue,
  format: FormatSeriesValue,
): string {
  if (value === null) return `${name}: no data in ${getPeriodLabel(period)}`;
  const current = `${name} ${format(value)} in ${getPeriodLabel(period)}`;
  return yearEarlier.value === null
    ? `${current}, no figure a year earlier`
    : `${current}, ${format(yearEarlier.value)} a year earlier`;
}

export function describeChart(
  title: string,
  countryName: string,
  { country, world, periods }: Chart,
  format: FormatSeriesValue,
): string {
  const span = `${periods[0]} to ${periods[periods.length - 1]}`;
  const countryLine = describeLine(countryName, country, format);
  return world.length === 0
    ? `${title}, ${countryName}, ${span}. ${countryLine}`
    : `${title}, ${countryName} and the world, ${span}. ${countryLine} ${describeLine('World', world, format)}`;
}
