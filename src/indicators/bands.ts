import { getBandColors } from './colors';
import { formatThreshold, formatTick } from './format';
import type { Indicator } from './types';

export interface Band {
  color: string;
  rangeLabel: string;
  from: number | null;
  to: number | null;
}

export interface ScaleTick {
  value: number;
  label: string;
  position: number;
}

export function getBandIndex(value: number, thresholds: readonly number[]): number {
  return thresholds.filter((threshold) => threshold <= value).length;
}

export function getScalePosition(value: number, thresholds: readonly number[]): number {
  const band = getBandIndex(value, thresholds);
  const isOpenEnded = band === 0 || band === thresholds.length;
  const from = thresholds[band - 1];
  const to = thresholds[band];
  const positionInBand = isOpenEnded ? 0.5 : (value - from) / (to - from);
  return (band + positionInBand) / (thresholds.length + 1);
}

function getRangeLabel(indicator: Indicator, from: number | null, to: number | null): string {
  if (from !== null && to !== null) {
    return `${formatThreshold(indicator, from)} to ${formatThreshold(indicator, to)}`;
  }
  if (to !== null) return `below ${formatThreshold(indicator, to)}`;
  return from === null ? 'any value' : `${formatThreshold(indicator, from)} or more`;
}

export function getBands(indicator: Indicator): Band[] {
  const { thresholds } = indicator.scale;
  return getBandColors(indicator.scale).map((color, index) => {
    const from = thresholds[index - 1] ?? null;
    const to = thresholds[index] ?? null;
    return { color, rangeLabel: getRangeLabel(indicator, from, to), from, to };
  });
}

export function getTicks(indicator: Indicator): ScaleTick[] {
  const { thresholds } = indicator.scale;
  return thresholds.map((value, index) => ({
    value,
    label: formatTick(indicator, value),
    position: (index + 1) / (thresholds.length + 1),
  }));
}
