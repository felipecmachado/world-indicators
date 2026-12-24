import type { CountryFill } from '../theme/fill';
import type { DivergingScale, IndicatorScale } from './types';

export const NO_DATA_FILL: CountryFill = { color: '#ece8dc', pattern: 'no-data' };

const SEQUENTIAL = ['#ecdcb8', '#dcc089', '#c79f5e', '#a97a3c', '#835624', '#573413'];
const NEUTRAL = '#d8d2c4';
const IMPROVING = { strong: '#2e5a07', middle: '#5d8d40', weak: '#96bf82' };
const WORSENING = { strong: '#a73449', middle: '#da6a78', weak: '#f0acb1' };

const DIVERGING_BEST_TO_WORST: ReadonlyMap<number, readonly string[]> = new Map([
  [5, [IMPROVING.strong, IMPROVING.middle, NEUTRAL, WORSENING.middle, WORSENING.strong]],
  [
    7,
    [
      IMPROVING.strong,
      IMPROVING.middle,
      IMPROVING.weak,
      NEUTRAL,
      WORSENING.weak,
      WORSENING.middle,
      WORSENING.strong,
    ],
  ],
]);

function getDivergingColors(scale: DivergingScale): readonly string[] | undefined {
  const bestToWorst = DIVERGING_BEST_TO_WORST.get(scale.thresholds.length + 1);
  return scale.goodDirection === 'down' ? bestToWorst : bestToWorst?.toReversed();
}

export function getBandColors(scale: IndicatorScale): readonly string[] {
  const colors = scale.type === 'sequential' ? SEQUENTIAL : getDivergingColors(scale);
  const bandCount = scale.thresholds.length + 1;
  if (colors?.length !== bandCount) {
    throw new Error(`No ${scale.type} palette has ${bandCount} bands`);
  }
  return colors;
}
