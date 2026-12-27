import type { CountryFill } from '../theme/fill';
import type { DivergingScale, IndicatorScale } from './types';

export const NO_DATA_FILL: CountryFill = { color: '#ece8dc', pattern: 'no-data' };
export const NO_OUTPUT_FILL: CountryFill = { color: '#f8f4ea', pattern: 'solid' };

interface SideColors {
  strong: string;
  middle: string;
  weak: string;
}

const FEW_BANDS = 5;
const SEQUENTIAL = ['#ecdcb8', '#dcc089', '#c79f5e', '#a97a3c', '#835624', '#573413'];
const STATUS_STEPS: Readonly<Record<number, readonly number[]>> = {
  4: [5, 4, 2, 0],
  5: [5, 4, 3, 2, 0],
};
const NEUTRAL = '#d8d2c4';
const IMPROVING: SideColors = { strong: '#2e5a07', middle: '#5d8d40', weak: '#96bf82' };
const WORSENING: SideColors = { strong: '#a73449', middle: '#da6a78', weak: '#f0acb1' };
const FALLING: SideColors = { strong: '#17497b', middle: '#467ab3', weak: '#83afdf' };
const RISING: SideColors = { strong: '#844b07', middle: '#b97a21', weak: '#e3b25a' };

function getDivergingColors(low: SideColors, high: SideColors, bandCount: number): readonly string[] {
  return bandCount === FEW_BANDS
    ? [low.strong, low.middle, NEUTRAL, high.middle, high.strong]
    : [low.strong, low.middle, low.weak, NEUTRAL, high.weak, high.middle, high.strong];
}

function pickDivergingColors({ thresholds, goodDirection }: DivergingScale): readonly string[] {
  const bandCount = thresholds.length + 1;
  if (goodDirection === null) return getDivergingColors(FALLING, RISING, bandCount);
  return goodDirection === 'down'
    ? getDivergingColors(IMPROVING, WORSENING, bandCount)
    : getDivergingColors(WORSENING, IMPROVING, bandCount);
}

function pickColors(scale: IndicatorScale): readonly string[] {
  if (scale.type === 'diverging') return pickDivergingColors(scale);
  if (scale.type === 'sequential') return SEQUENTIAL;
  const steps = STATUS_STEPS[scale.thresholds.length + 1] ?? [];
  return steps.map((step) => SEQUENTIAL[step]);
}

export function getBandColors(scale: IndicatorScale): readonly string[] {
  const colors = pickColors(scale);
  const bandCount = scale.thresholds.length + 1;
  if (colors.length !== bandCount) {
    throw new Error(`No ${scale.type} palette has ${bandCount} bands`);
  }
  return colors;
}
