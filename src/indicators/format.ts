import type { Messages } from '../i18n/messages';
import { findScale, type AmountScale } from '../i18n/phrases';
import {
  getOutputKind,
  isAmountStyle,
  isAtFloor,
  isGrowth,
  isOutput,
  isOutputStyle,
} from './lens';
import { hasFlooredEnd, hidesChange, type Measurement } from './measurements';
import type { Period } from './periods';
import { getStatus } from './statuses';
import type { AmountStyle, Indicator, IndicatorLens, Series, ValueStyle } from './types';

const MINUS = '\u2212';
const WORD_JOINER = '\u2060';
const THOUSAND = 1e3;
const THRESHOLD_DECIMALS = 3;
export const SMALLEST_SHOWN_SHARE = 0.1;
const DOLLAR_STYLES: readonly ValueStyle[] = ['money', 'price', 'us-dollars', 'dollar-amount'];
const STYLES_WITH_ONE_UNIT_A_RANGE: readonly ValueStyle[] = ['years', 'degrees'];
const DECIMALS: Record<Exclude<ValueStyle, AmountStyle>, number> = {
  percent: 1,
  'percent-change': 1,
  money: 0,
  'international-dollars': 0,
  price: 2,
  years: 1,
  degrees: 1,
  index: 1,
  'index-2010': 1,
  'index-2015': 1,
  'per-100k': 1,
  'per-100k-adults': 1,
  'per-1000-births': 1,
  'per-100k-births': 0,
  'per-1000': 1,
  'per-1000-women': 1,
  'per-100': 1,
  'per-100-working-age': 1,
  'per-million': 0,
  'per-km2': 1,
  litres: 1,
  births: 2,
  tonnes: 2,
  micrograms: 1,
  'kg-per-hectare': 0,
  kwh: 0,
  burgers: 0,
};

export interface AxisUnit {
  divisor: number;
  name: string | null;
}

const PLAIN_UNIT: AxisUnit = { divisor: 1, name: null };

const formatters = new Map<string, Intl.NumberFormat>();

function getFormatter(locale: string, minDecimals: number, maxDecimals: number): Intl.NumberFormat {
  const key = `${locale} ${minDecimals} ${maxDecimals}`;
  const known = formatters.get(key);
  if (known) return known;
  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
  formatters.set(key, formatter);
  return formatter;
}

function formatAbsolute(
  { locale }: Messages,
  value: number,
  minDecimals: number,
  maxDecimals: number,
): string {
  return getFormatter(locale, minDecimals, maxDecimals).format(Math.abs(value));
}

function getAmountScales({ outputScales }: Messages, style: AmountStyle): readonly AmountScale[] {
  return outputScales[style === 'dollar-amount' ? 'us-dollars' : style];
}

function formatScaled(
  messages: Messages,
  value: number,
  scales: readonly AmountScale[],
): string {
  const scale = findScale(scales, value);
  if (!scale) return formatAbsolute(messages, value, 0, 0);
  const { divisor, minDecimals, maxDecimals, unit } = scale;
  return `${formatAbsolute(messages, value / divisor, minDecimals, maxDecimals)}${unit}`;
}

function isShownAsZero(absoluteText: string): boolean {
  return !/[1-9]/.test(absoluteText);
}

function getSign(value: number, absoluteText: string, showPlus: boolean): string {
  if (isShownAsZero(absoluteText)) return '';
  if (value < 0) return MINUS;
  return showPlus ? '+' : '';
}

function getCurrency({ units }: Messages, style: ValueStyle): string {
  if (style === 'international-dollars') return units.internationalCurrency;
  return DOLLAR_STYLES.includes(style) ? units.currency : '';
}

function formatStyledAbsolute(messages: Messages, value: number, style: ValueStyle): string {
  const text = isAmountStyle(style)
    ? formatScaled(messages, value, getAmountScales(messages, style))
    : formatAbsolute(messages, value, DECIMALS[style], DECIMALS[style]);
  return `${getCurrency(messages, style)}${text}`;
}

function getSuffix({ units }: Messages, style: ValueStyle): string {
  if (style === 'percent' || style === 'percent-change') return units.percent;
  if (style === 'degrees') return units.degrees;
  return style === 'years' ? units.years : '';
}

function formatPlain(messages: Messages, value: number, style: ValueStyle): string {
  const text = formatStyledAbsolute(messages, value, style);
  return `${getSign(value, text, false)}${text}`;
}

export function formatValue(messages: Messages, value: number, style: ValueStyle): string {
  return `${formatPlain(messages, value, style)}${getSuffix(messages, style)}`;
}

export function formatRangeStart(messages: Messages, value: number, style: ValueStyle): string {
  return STYLES_WITH_ONE_UNIT_A_RANGE.includes(style)
    ? formatPlain(messages, value, style)
    : formatValue(messages, value, style);
}

export function formatMagnitude(messages: Messages, value: number, style: ValueStyle): string {
  return formatValue(messages, Math.abs(value), style);
}

export function formatChange(messages: Messages, value: number, style: ValueStyle): string {
  const text = formatStyledAbsolute(messages, value, style);
  const suffix = style === 'percent-change' ? messages.units.percent : '';
  return `${getSign(value, text, true)}${text}${suffix}`;
}

export function formatChangeSize(messages: Messages, value: number, style: ValueStyle): string | null {
  const text = formatStyledAbsolute(messages, value, style);
  if (isShownAsZero(text)) return null;
  if (style === 'percent-change') return `${text}${messages.units.percent}`;
  return `${text} ${messages.getChangeUnit(style, Math.abs(value))}`.trim();
}

export function formatWholeShare(messages: Messages, share: number): string {
  const percent = formatAbsolute(messages, Math.floor(share * 100 + 1e-9), 0, 0);
  return `${percent}${messages.units.percent}`;
}

export function formatFloor(
  messages: Messages,
  { reportingFloor = 0, valueStyle }: Indicator,
): string {
  return formatValue(messages, reportingFloor, valueStyle);
}

export function formatUnsignedLevel(
  messages: Messages,
  indicator: Indicator,
  value: number,
): string {
  return isAtFloor(indicator, value)
    ? `<${formatFloor(messages, indicator)}`
    : formatValue(messages, value, indicator.valueStyle);
}

export function formatLevel(messages: Messages, indicator: Indicator, value: number): string {
  const { valueStyle } = indicator;
  return isGrowth(indicator)
    ? `${formatChange(messages, value, valueStyle)}${getSuffix(messages, valueStyle)}`
    : formatUnsignedLevel(messages, indicator, value);
}

export function formatShownValue(messages: Messages, lens: IndicatorLens, value: number): string {
  return lens.windowYears === null
    ? formatLevel(messages, lens.indicator, value)
    : formatChange(messages, value, lens.valueStyle);
}

export function formatMeasurement(
  messages: Messages,
  lens: IndicatorLens,
  measurement: Measurement,
): string {
  const { value, output } = measurement;
  const status = getStatus(lens.indicator, value);
  if (status !== null) return messages.statuses.names[status];
  if (hidesChange(measurement)) return `<${formatFloor(messages, lens.indicator)}`;
  if (hasFlooredEnd(measurement)) {
    return `${value < 0 ? '<' : '>'}${formatShownValue(messages, lens, value)}`;
  }
  return output?.state === 'none' || output?.state === 'started'
    ? messages.outputStates[getOutputKind(lens.indicator)][output.state]
    : formatShownValue(messages, lens, value);
}

export function isShareShown(share: number): boolean {
  return !isShownAsZero(share.toFixed(DECIMALS.percent));
}

export function formatShare(messages: Messages, share: number): string {
  return isShareShown(share)
    ? formatValue(messages, share, 'percent')
    : `<${formatValue(messages, SMALLEST_SHOWN_SHARE, 'percent')}`;
}

export function withUnit(messages: Messages, text: string, value: number, style: ValueStyle): string {
  return `${text} ${messages.getValueUnit(style, value)}`.trim();
}

export function formatWithUnit(messages: Messages, indicator: Indicator, value: number): string {
  return withUnit(messages, formatLevel(messages, indicator, value), value, indicator.valueStyle);
}

export function formatFigure(messages: Messages, indicator: Indicator, value: number): string {
  return isOutput(indicator)
    ? formatWithUnit(messages, indicator, value)
    : formatLevel(messages, indicator, value);
}

function getScaleSuffix({ units }: Messages, { indicator, windowYears }: IndicatorLens): string {
  return windowYears === null && isOutput(indicator) ? units.percent : '';
}

function formatDollarThreshold(
  messages: Messages,
  threshold: number,
  scales: readonly AmountScale[],
): string {
  const { divisor, unit } = findScale(scales, threshold) ?? { divisor: 1, unit: '' };
  return `${formatAbsolute(messages, threshold / divisor, 0, THRESHOLD_DECIMALS)}${unit}`;
}

export function formatTick(messages: Messages, lens: IndicatorLens, threshold: number): string {
  if (lens.valueStyle === 'dollar-amount') {
    return formatDollarThreshold(messages, threshold, messages.dollarTickScales);
  }
  const isCompact = Math.abs(threshold) >= THOUSAND;
  const shown = isCompact ? threshold / THOUSAND : threshold;
  const text = formatAbsolute(messages, shown, 0, THRESHOLD_DECIMALS);
  const sign = getSign(threshold, text, lens.scale.type === 'diverging');
  const suffix = isCompact ? messages.units.thousand : getScaleSuffix(messages, lens);
  return `${sign}${text}${suffix}`;
}

export function getAxisUnit(messages: Messages, style: ValueStyle, highest: number): AxisUnit {
  if (!isAmountStyle(style)) return { ...PLAIN_UNIT, name: messages.axisUnits[style] ?? null };
  const scales = getAmountScales(messages, style);
  const divisor = findScale(scales, highest)?.divisor;
  const plural = scales.find((scale) => scale.divisor === divisor);
  if (!plural) return PLAIN_UNIT;
  const parts = [getCurrency(messages, style), plural.unit, messages.getValueUnit(style, plural.from)];
  const name = parts.map((part) => part.trim()).filter((part) => part !== '');
  return { divisor: plural.divisor, name: name.join(' ') };
}

export function formatAxisValue(
  messages: Messages,
  value: number,
  style: ValueStyle,
  { divisor }: AxisUnit,
): string {
  if (isAmountStyle(style)) return formatAbsolute(messages, value / divisor, 0, 2);
  const { units } = messages;
  const currency = getCurrency(messages, style);
  const isCompact = currency !== '' && Math.abs(value) >= THOUSAND;
  const text = formatAbsolute(messages, isCompact ? value / THOUSAND : value, 0, 2);
  const amount = `${currency}${text}${isCompact ? units.thousand : ''}`;
  return `${getSign(value, text, false)}${amount}${style === 'percent' ? units.percent : ''}`;
}

export function formatThreshold(
  messages: Messages,
  lens: IndicatorLens,
  threshold: number,
): string {
  if (lens.valueStyle === 'dollar-amount') {
    const amount = formatDollarThreshold(messages, threshold, messages.dollarThresholdScales);
    return `${messages.units.currency}${amount}`;
  }
  const text = formatAbsolute(messages, threshold, 0, THRESHOLD_DECIMALS);
  const sign = getSign(threshold, text, lens.scale.type === 'diverging');
  const currency = isOutputStyle(lens.valueStyle) ? '' : getCurrency(messages, lens.valueStyle);
  return `${sign}${currency}${text}${getScaleSuffix(messages, lens)}`;
}

export function formatThresholdSize(
  messages: Messages,
  { valueStyle }: IndicatorLens,
  size: number,
  hasUnit: boolean,
): string {
  const text = formatAbsolute(messages, size, 0, THRESHOLD_DECIMALS);
  if (!hasUnit) return text;
  if (valueStyle === 'percent-change') return `${text}${messages.units.percent}`;
  return `${text} ${messages.getSizeUnit(valueStyle, size)}`.trim();
}

export function formatPopulation(messages: Messages, value: number): string {
  return formatScaled(messages, value, messages.populationScales);
}

export function getPeriodLabel({ quarterLetter }: Messages, period: Period): string {
  return period.replace('-Q', `-${WORD_JOINER}${quarterLetter}`);
}

export function formatSource(messages: Messages, { source, edition }: Series): string {
  const name = messages.sources[source];
  if (edition === null) return name;
  const month = new Intl.DateTimeFormat(messages.locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(edition));
  return `${name}, ${month}`;
}
