import type {
  AmountStyle,
  BalanceId,
  ChangeWindow,
  Indicator,
  IndicatorId,
  IndicatorLens,
  IndicatorMode,
  NotAveragedId,
  OutputId,
  OutputKind,
  OutputStyle,
  ProductId,
  SeriesValue,
  StatusIndicatorId,
  TotalId,
  ValueStyle,
} from './types';

export const CHANGE_WINDOWS: readonly ChangeWindow[] = [1, 3, 5, 10];

const FULL_SHARE = 100;

const OUTPUT_STYLES: readonly ValueStyle[] = [
  'barrels-a-day',
  'cubic-metres',
  'coal-tonnes',
  'farm-tonnes',
  'us-dollars',
  'passengers',
  'people',
  'co2-tonnes',
  'articles',
] satisfies OutputStyle[];

const PRODUCT_IDS: readonly IndicatorId[] = [
  'oil-production',
  'gas-production',
  'coal-production',
  'wheat-production',
  'rice-production',
  'soybean-production',
  'coffee-production',
  'beef-production',
] satisfies ProductId[];

const TOTAL_IDS: readonly IndicatorId[] = [
  'gdp',
  'air-passengers',
  'population',
  'co2-emissions',
  'scientific-articles',
] satisfies TotalId[];

const BALANCE_IDS: readonly IndicatorId[] = [
  'current-account',
  'net-migration',
  'temperature-against-average',
] satisfies BalanceId[];

const NOT_AVERAGED_IDS: readonly IndicatorId[] = [
  'inequality',
  'temperature',
  'temperature-against-average',
  'electric-car-sales',
  'real-house-prices',
  'house-prices-to-income',
] satisfies NotAveragedId[];

const STATUS_INDICATOR_IDS: readonly IndicatorId[] = [
  'same-sex-marriage',
  'cannabis',
  'medical-cannabis',
] satisfies StatusIndicatorId[];

export function isOutputStyle(style: ValueStyle): style is OutputStyle {
  return OUTPUT_STYLES.includes(style);
}

export function isAmountStyle(style: ValueStyle): style is AmountStyle {
  return style === 'dollar-amount' || isOutputStyle(style);
}

export function isProductId(id: IndicatorId): id is ProductId {
  return PRODUCT_IDS.includes(id);
}

export function isOutputId(id: IndicatorId): id is OutputId {
  return isProductId(id) || TOTAL_IDS.includes(id);
}

export function isOutput({ valueStyle }: Indicator): boolean {
  return isOutputStyle(valueStyle);
}

export function isAmount({ valueStyle }: Indicator): boolean {
  return isAmountStyle(valueStyle);
}

export function getOutputKind({ id }: Indicator): OutputKind {
  return isProductId(id) ? 'production' : 'total';
}

export function isBalanceId(id: IndicatorId): id is BalanceId {
  return BALANCE_IDS.includes(id);
}

export function isNotAveragedId(id: IndicatorId): id is NotAveragedId {
  return NOT_AVERAGED_IDS.includes(id);
}

export function isStatusIndicatorId(id: IndicatorId): id is StatusIndicatorId {
  return STATUS_INDICATOR_IDS.includes(id);
}

export function hasStatuses({ statuses }: Indicator): boolean {
  return statuses !== undefined;
}

export function hasMarkedEstimates({ estimates }: Indicator): boolean {
  return estimates === 'marked';
}

export function hasChange({ change }: Indicator): boolean {
  return CHANGE_WINDOWS.some((windowYears) => change.thresholds[windowYears] !== undefined);
}

export function hasChangeMap(indicator: Indicator): boolean {
  return hasChange(indicator) && !hasStatuses(indicator) && !indicator.isLevelOnly;
}

export function hasLevelMap({ isChangeOnly }: Indicator): boolean {
  return !isChangeOnly;
}

export function hasModeSwitch(indicator: Indicator): boolean {
  return hasLevelMap(indicator) && hasChangeMap(indicator);
}

export function isGrowth({ scale }: Indicator): boolean {
  return scale.type === 'diverging';
}

export function isAtFloor({ reportingFloor }: Indicator, value: SeriesValue): boolean {
  return reportingFloor !== undefined && value !== null && value <= reportingFloor;
}

export function roundUpToFull({ fullFrom }: Indicator, value: SeriesValue): SeriesValue {
  return fullFrom !== undefined && value !== null && value >= fullFrom ? FULL_SHARE : value;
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
