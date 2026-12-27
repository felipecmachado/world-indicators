import type { Period, YearTally } from '../../indicators';
import type { PlotPoint } from '../chart/chartScale';

export interface ShareArea {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface SharePoint extends PlotPoint {
  tally: YearTally;
}

const LABEL_STEP = 5;
const MIN_YEARS_BEFORE_NOW = 3;

export function toPercent(share: number): number {
  return Math.round(share * 100);
}

export function getShareY(percent: number, { top, bottom }: ShareArea): number {
  return bottom - (percent / 100) * (bottom - top);
}

export function placeShares(years: readonly YearTally[], area: ShareArea): SharePoint[] {
  const { left, right } = area;
  const last = years.length - 1;
  return years.map((tally, index) => ({
    tally,
    x: last === 0 ? right : left + (index / last) * (right - left),
    y: tally.share === null ? null : getShareY(tally.share * 100, area),
  }));
}

export function findShareIndex(x: number, { left, right }: ShareArea, count: number): number {
  const index = Math.round(((x - left) / (right - left)) * (count - 1));
  return Math.min(count - 1, Math.max(0, index));
}

export function isLabelled(year: Period, index: number, count: number): boolean {
  return Number(year) % LABEL_STEP === 0 && count - 1 - index >= MIN_YEARS_BEFORE_NOW;
}
