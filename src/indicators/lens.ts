import type {
  ChangeWindow,
  Indicator,
  IndicatorId,
  IndicatorLens,
  IndicatorMode,
  OutputId,
  OutputStyle,
  ValueStyle,
} from './types';

export const CHANGE_WINDOWS: readonly ChangeWindow[] = [1, 3, 5, 10];

const OUTPUT_STYLES: readonly ValueStyle[] = [
  'barrels-a-day',
  'cubic-metres',
  'coal-tonnes',
  'farm-tonnes',
] satisfies OutputStyle[];

const OUTPUT_IDS: readonly IndicatorId[] = [
  'oil-production',
  'gas-production',
  'coal-production',
  'wheat-production',
  'rice-production',
  'soybean-production',
  'coffee-production',
  'beef-production',
] satisfies OutputId[];

export function isOutputStyle(style: ValueStyle): style is OutputStyle {
  return OUTPUT_STYLES.includes(style);
}

export function isOutputId(id: IndicatorId): id is OutputId {
  return OUTPUT_IDS.includes(id);
}

export function isOutput({ valueStyle }: Indicator): boolean {
  return isOutputStyle(valueStyle);
}

export function isGrowth({ scale }: Indicator): boolean {
  return scale.type === 'diverging';
}

export function isQuarterly({ timing }: Indicator): boolean {
  return timing.type === 'quarterly';
}

export function isSparse({ timing }: Indicator): boolean {
  return timing.type === 'sparse';
}

export function getMode({ windowYears }: IndicatorLens): IndicatorMode {
  return windowYears === null ? 'level' : 'change';
}

export function createLevelLens(indicator: Indicator): IndicatorLens {
  const { valueStyle, scale } = indicator;
  return { indicator, windowYears: null, valueStyle, scale };
}

export function createChangeLens(indicator: Indicator, windowYears: ChangeWindow): IndicatorLens {
  const { valueStyle, goodDirection, thresholds } = indicator.change;
  const chosen = thresholds[windowYears];
  if (!chosen) throw new Error(`${indicator.id} has no change over ${windowYears} years`);
  return {
    indicator,
    windowYears,
    valueStyle,
    scale: { type: 'diverging', thresholds: chosen, goodDirection },
  };
}
