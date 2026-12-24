import { getBandColors } from './colors';
import type { IndicatorScale } from './types';

export interface Band {
  color: string;
  from: number | null;
  to: number | null;
}

export interface ScaleTick {
  value: number;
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

export function getBands(scale: IndicatorScale): Band[] {
  const { thresholds } = scale;
  return getBandColors(scale).map((color, index) => {
    const from = thresholds[index - 1] ?? null;
    const to = thresholds[index] ?? null;
    return { color, from, to };
  });
}

export function getTicks({ thresholds }: IndicatorScale): ScaleTick[] {
  return thresholds.map((value, index) => ({
    value,
    position: (index + 1) / (thresholds.length + 1),
  }));
}
