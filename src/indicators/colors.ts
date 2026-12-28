import type { CountryFill } from '../theme/fill';
import type { DivergingScale, IndicatorScale, StatusRamp, StatusScale } from './types';

export const NO_DATA_FILL: CountryFill = { color: '#ecece8', pattern: 'no-data' };
export const NO_OUTPUT_FILL: CountryFill = { color: '#fafafa', pattern: 'solid' };

interface SideColors {
  strong: string;
  middle: string;
  weak: string;
}

const FEW_BANDS = 5;
const SEQUENTIAL = ['#e6ead3', '#cbd6b1', '#abb988', '#83935e', '#5b6a3e', '#363f25'];
const STATUS_NEUTRAL = '#efe6d2';
const STATUS_COLORS: Readonly<Record<StatusRamp, readonly (readonly string[])[]>> = {
  brown: [
    ['#54382a', '#8a6048', '#c79c7c', STATUS_NEUTRAL],
    ['#54382a', '#80573f', '#a87c5e', '#cda588', STATUS_NEUTRAL],
  ],
  green: [
    ['#33401f', '#61733f', '#98ab70', STATUS_NEUTRAL],
    ['#2f3a1d', '#4f5f34', '#75874f', '#a0b17b', STATUS_NEUTRAL],
  ],
};
const NEUTRAL = '#e1dcd7';
const IMPROVING: SideColors = { strong: '#1d5a47', middle: '#569379', weak: '#a5cbab' };
const WORSENING: SideColors = { strong: '#a34a33', middle: '#d9906c', weak: '#f4c8a6' };
const FALLING: SideColors = { strong: '#2f527d', middle: '#6d92c1', weak: '#b3cbe8' };
const RISING: SideColors = { strong: '#7d5c1c', middle: '#c79b45', weak: '#efd08a' };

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

function pickStatusColors({ ramp, thresholds }: StatusScale): readonly string[] {
  return STATUS_COLORS[ramp].find(({ length }) => length === thresholds.length + 1) ?? [];
}

function pickColors(scale: IndicatorScale): readonly string[] {
  if (scale.type === 'diverging') return pickDivergingColors(scale);
  if (scale.type === 'sequential') return SEQUENTIAL;
  return pickStatusColors(scale);
}

export function getBandColors(scale: IndicatorScale): readonly string[] {
  const colors = pickColors(scale);
  const bandCount = scale.thresholds.length + 1;
  if (colors.length !== bandCount) {
    throw new Error(`No ${scale.type} palette has ${bandCount} bands`);
  }
  return colors;
}
