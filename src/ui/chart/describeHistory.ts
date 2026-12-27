import type { Messages } from '../../i18n';
import type { ChartPhrase } from '../../i18n/phrases';
import {
  getPeriodLabel,
  getYear,
  markEstimate,
  type AxisUnit,
  type Period,
  type PeriodValue,
} from '../../indicators';
import type { Chart } from './chartScale';

interface KnownPoint extends PeriodValue {
  value: number;
}

export type FormatSeriesValue = (value: number) => string;

function isKnown(point: PeriodValue): point is KnownPoint {
  return point.value !== null;
}

export function describeChartTitle(
  title: string,
  { name }: AxisUnit,
  periods: readonly Period[],
): string {
  const years = `${getYear(periods[0])}–${getYear(periods[periods.length - 1])}`;
  return [title, name, years].filter((part) => part !== null).join(', ');
}

export function findLastKnown<T extends PeriodValue>(
  points: readonly T[],
  lastIndex: number,
): T | null {
  return points.findLast((point, index) => index <= lastIndex && isKnown(point)) ?? null;
}

export function describeLine(
  messages: Messages,
  name: string,
  points: readonly PeriodValue[],
  format: FormatSeriesValue,
): string {
  const known = points.filter(isKnown);
  if (known.length === 0) return `${messages.noDataFor(name)}.`;
  const first = known[0];
  const last = known[known.length - 1];
  const peak = known.reduce((highest, point) => (point.value > highest.value ? point : highest));
  const label = ({ period }: KnownPoint) => getPeriodLabel(messages, period);
  const moments = [messages.valueInPeriod(format(first.value), label(first))];
  if (peak !== first && peak !== last) {
    moments.push(messages.peakInPeriod(format(peak.value), label(peak)));
  }
  if (last !== first) moments.push(messages.valueInPeriod(format(last.value), label(last)));
  return `${name}: ${moments.join(', ')}.`;
}

function addPeriod(text: string, period: Period, shownPeriod: Period): string {
  return period === shownPeriod ? text : `${text} (${period})`;
}

export function describeAnnualPoint(
  messages: Messages,
  name: string,
  point: PeriodValue | null,
  shownPeriod: Period,
  format: FormatSeriesValue,
  isMarked = false,
): string {
  if (!point || point.value === null) return messages.noFigureThisYear(name);
  const dated = addPeriod(`${name} ${format(point.value)}`, point.period, shownPeriod);
  return point.isEstimate ? messages.estimatedCaption(dated, isMarked) : dated;
}

export function describePlacePoint(
  messages: Messages,
  name: string,
  point: PeriodValue | null,
  shownPeriod: Period,
  format: FormatSeriesValue,
): string {
  if (!point || point.value === null) return messages.noFigureThisYear(name);
  const figure = markEstimate(messages, format(point.value), point.isEstimate);
  return addPeriod(`${name} ${figure}`, point.period, shownPeriod);
}

export function describeQuarter(
  messages: Messages,
  name: string,
  { period, value }: PeriodValue,
  yearEarlier: PeriodValue,
  format: FormatSeriesValue,
): string {
  const label = getPeriodLabel(messages, period);
  if (value === null) return messages.noDataIn(name, label);
  return messages.withYearEarlier(
    messages.valueInPeriod(`${name} ${format(value)}`, label),
    yearEarlier.value === null ? null : format(yearEarlier.value),
  );
}

export function describeChart(
  messages: Messages,
  title: string,
  countryName: string,
  { country, world, periods }: Chart,
  format: FormatSeriesValue,
): string {
  const phrase: ChartPhrase = {
    title,
    country: countryName,
    from: getPeriodLabel(messages, periods[0]),
    to: getPeriodLabel(messages, periods[periods.length - 1]),
  };
  const countryLine = describeLine(messages, countryName, country, format);
  if (world.length === 0) return `${messages.describeCountryChart(phrase)} ${countryLine}`;
  const worldLine = describeLine(messages, messages.world, world, format);
  return `${messages.describeWorldChart(phrase)} ${countryLine} ${worldLine}`;
}
