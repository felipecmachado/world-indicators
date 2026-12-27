import { getYear, type YearTally } from '../../indicators';
import type { AxisTick, ChartArea } from '../chart/chartScale';
import type { PlotPoint } from '../chart/linePath';

export interface SharePoint extends PlotPoint {
  tally: YearTally;
}

const LABEL_STEP = 5;
const MIN_YEARS_BEFORE_NOW = 3;

export function toPercent(share: number): number {
  return Math.round(share * 100);
}

export function getShareY(percent: number, { top, bottom }: ChartArea): number {
  return bottom - (percent / 100) * (bottom - top);
}

export function placeShares(years: readonly YearTally[], area: ChartArea): SharePoint[] {
  const { left, right } = area;
  const last = years.length - 1;
  return years.map((tally, index) => ({
    tally,
    x: last === 0 ? right : left + (index / last) * (right - left),
    y: tally.share === null ? null : getShareY(tally.share * 100, area),
  }));
}

export function listShareTicks(points: readonly SharePoint[]): AxisTick[] {
  return points.flatMap(({ x, tally: { year } }, index) => {
    const isTick =
      year !== null &&
      getYear(year) % LABEL_STEP === 0 &&
      points.length - 1 - index >= MIN_YEARS_BEFORE_NOW;
    return isTick ? [{ text: year, x }] : [];
  });
}
