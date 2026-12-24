import type { Messages } from '../i18n/messages';
import { isGrowth } from './lens';
import type { Period } from './periods';
import type { Indicator, IndicatorLens, Series, ValueStyle } from './types';

const MINUS = '\u2212';
const WORD_JOINER = '\u2060';
const THOUSAND = 1e3;
const DECIMALS: Record<ValueStyle, number> = {
  percent: 1,
  'percent-change': 1,
  money: 0,
  years: 1,
  index: 1,
  'per-100k': 1,
  births: 2,
};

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

function isShownAsZero(absoluteText: string): boolean {
  return !/[1-9]/.test(absoluteText);
}

function getSign(value: number, absoluteText: string, showPlus: boolean): string {
  if (isShownAsZero(absoluteText)) return '';
  if (value < 0) return MINUS;
  return showPlus ? '+' : '';
}

function formatStyledAbsolute(messages: Messages, value: number, style: ValueStyle): string {
  const text = formatAbsolute(messages, value, DECIMALS[style], DECIMALS[style]);
  return style === 'money' ? `${messages.units.currency}${text}` : text;
}

function getSuffix({ units }: Messages, style: ValueStyle): string {
  if (style === 'percent' || style === 'percent-change') return units.percent;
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
  return style === 'years'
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

export function formatLevel(messages: Messages, indicator: Indicator, value: number): string {
  const { valueStyle } = indicator;
  return isGrowth(indicator)
    ? `${formatChange(messages, value, valueStyle)}${getSuffix(messages, valueStyle)}`
    : formatValue(messages, value, valueStyle);
}

export function formatShownValue(messages: Messages, lens: IndicatorLens, value: number): string {
  return lens.windowYears === null
    ? formatLevel(messages, lens.indicator, value)
    : formatChange(messages, value, lens.valueStyle);
}

export function withUnit(messages: Messages, text: string, value: number, style: ValueStyle): string {
  return `${text} ${messages.getValueUnit(style, value)}`.trim();
}

export function formatWithUnit(messages: Messages, indicator: Indicator, value: number): string {
  return withUnit(messages, formatLevel(messages, indicator, value), value, indicator.valueStyle);
}

export function formatTick(messages: Messages, { scale }: IndicatorLens, threshold: number): string {
  const isCompact = Math.abs(threshold) >= THOUSAND;
  const text = formatAbsolute(messages, isCompact ? threshold / THOUSAND : threshold, 0, 2);
  const sign = getSign(threshold, text, scale.type === 'diverging');
  return `${sign}${text}${isCompact ? messages.units.thousand : ''}`;
}

export function formatAxisValue(messages: Messages, value: number, style: ValueStyle): string {
  const { units } = messages;
  const isCompact = style === 'money' && Math.abs(value) >= THOUSAND;
  const text = formatAbsolute(messages, isCompact ? value / THOUSAND : value, 0, 2);
  const amount = `${style === 'money' ? units.currency : ''}${text}${isCompact ? units.thousand : ''}`;
  return `${getSign(value, text, false)}${amount}${style === 'percent' ? units.percent : ''}`;
}

export function formatThreshold(
  messages: Messages,
  { scale, valueStyle }: IndicatorLens,
  threshold: number,
): string {
  const text = formatAbsolute(messages, threshold, 0, 2);
  const sign = getSign(threshold, text, scale.type === 'diverging');
  return `${sign}${valueStyle === 'money' ? messages.units.currency : ''}${text}`;
}

export function formatPopulation(messages: Messages, value: number): string {
  const scale = messages.populationScales.find(({ from }) => value >= from);
  if (!scale) return formatAbsolute(messages, value, 0, 0);
  const { divisor, minDecimals, maxDecimals, unit } = scale;
  return `${formatAbsolute(messages, value / divisor, minDecimals, maxDecimals)}${unit}`;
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
