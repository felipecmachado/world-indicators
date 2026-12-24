import { isChange } from './measures';
import type { Indicator, ValueStyle } from './types';

const MINUS = '\u2212';
const MILLION = 1e6;
const BILLION = 1e9;
const THOUSAND = 1e3;

const CHANGE_UNITS: Record<ValueStyle, string> = { percent: 'points', years: 'years', money: '' };

const ORDINAL_RULES = new Intl.PluralRules('en-US', { type: 'ordinal' });
const ORDINAL_SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'st',
  two: 'nd',
  few: 'rd',
};

function formatAbsolute(value: number, minDecimals: number, maxDecimals: number): string {
  return Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
}

function isShownAsZero(absoluteText: string): boolean {
  return !/[1-9]/.test(absoluteText);
}

function getSign(value: number, absoluteText: string, showPlus: boolean): string {
  if (isShownAsZero(absoluteText)) return '';
  if (value < 0) return MINUS;
  return showPlus ? '+' : '';
}

function formatStyledAbsolute(value: number, style: ValueStyle): string {
  if (style === 'money') return `US$${formatAbsolute(value, 0, 0)}`;
  return formatAbsolute(value, 1, 1);
}

function getSuffix(style: ValueStyle): string {
  if (style === 'percent') return '%';
  return style === 'years' ? ' years' : '';
}

function formatPlain(value: number, style: ValueStyle): string {
  const text = formatStyledAbsolute(value, style);
  return `${getSign(value, text, false)}${text}`;
}

export function formatValue(value: number, style: ValueStyle): string {
  return `${formatPlain(value, style)}${getSuffix(style)}`;
}

export function formatRange(from: number, to: number, style: ValueStyle): string {
  const start = style === 'years' ? formatPlain(from, style) : formatValue(from, style);
  return `${start} to ${formatValue(to, style)}`;
}

export function formatMagnitude(value: number, style: ValueStyle): string {
  return formatValue(Math.abs(value), style);
}

export function formatChange(value: number, style: ValueStyle): string {
  const text = formatStyledAbsolute(value, style);
  return `${getSign(value, text, true)}${text}`;
}

export function getChangeUnit(style: ValueStyle): string {
  return CHANGE_UNITS[style];
}

export function formatIndicatorValue(indicator: Indicator, value: number): string {
  if (isChange(indicator.measure)) return formatChange(value, indicator.valueStyle);
  if (indicator.kind === 'level') return formatValue(value, indicator.valueStyle);
  return `${formatChange(value, indicator.valueStyle)}${getSuffix(indicator.valueStyle)}`;
}

export function formatTick(indicator: Indicator, threshold: number): string {
  const isCompact = Math.abs(threshold) >= THOUSAND;
  const text = formatAbsolute(isCompact ? threshold / THOUSAND : threshold, 0, 2);
  const sign = getSign(threshold, text, indicator.scale.type === 'diverging');
  return `${sign}${text}${isCompact ? 'k' : ''}`;
}

export function formatAxisValue(value: number, style: ValueStyle): string {
  const isCompact = style === 'money' && Math.abs(value) >= THOUSAND;
  const text = formatAbsolute(isCompact ? value / THOUSAND : value, 0, 2);
  const amount = `${style === 'money' ? 'US$' : ''}${text}${isCompact ? 'k' : ''}`;
  return `${getSign(value, text, false)}${amount}${style === 'percent' ? '%' : ''}`;
}

export function formatSeriesValue(indicator: Indicator, value: number): string {
  return isChange(indicator.measure)
    ? formatValue(value, indicator.valueStyle)
    : formatIndicatorValue(indicator, value);
}

export function formatThreshold(indicator: Indicator, threshold: number): string {
  const text = formatAbsolute(threshold, 0, 2);
  const sign = getSign(threshold, text, indicator.scale.type === 'diverging');
  return `${sign}${indicator.valueStyle === 'money' ? 'US$' : ''}${text}`;
}

export function formatPopulation(value: number): string {
  if (value >= BILLION) return `${formatAbsolute(value / BILLION, 1, 2)} billion`;
  if (value >= MILLION) return `${formatAbsolute(value / MILLION, 1, 1)} million`;
  return formatAbsolute(value, 0, 0);
}

export function formatOrdinal(value: number): string {
  return `${formatAbsolute(value, 0, 0)}${ORDINAL_SUFFIXES[ORDINAL_RULES.select(value)] ?? 'th'}`;
}
