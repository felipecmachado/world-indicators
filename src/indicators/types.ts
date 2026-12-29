import type { Period } from './periods';

export type ProductId =
  | 'oil-production'
  | 'gas-production'
  | 'coal-production'
  | 'wheat-production'
  | 'rice-production'
  | 'soybean-production'
  | 'coffee-production'
  | 'beef-production';

export type TotalId = 'gdp' | 'air-passengers' | 'population' | 'co2-emissions' | 'scientific-articles';

export type OutputId = ProductId | TotalId;

export type OutputKind = 'production' | 'total';

export type BalanceId = 'current-account' | 'net-migration' | 'temperature-against-average';

export type StatusIndicatorId = 'same-sex-marriage' | 'cannabis' | 'medical-cannabis';

export type StatusId =
  | 'legal'
  | 'court-ruling'
  | 'parts'
  | 'unions'
  | 'tolerated'
  | 'not-legal'
  | 'prescription'
  | 'products'
  | 'no-programme';

export type NotAveragedId =
  | 'inequality'
  | 'temperature'
  | 'temperature-against-average'
  | 'electric-car-sales'
  | 'real-house-prices'
  | 'house-prices-to-income';

export type IndicatorId =
  | OutputId
  | BalanceId
  | NotAveragedId
  | StatusIndicatorId
  | 'unemployment'
  | 'unemployment-quarterly'
  | 'youth-unemployment'
  | 'women-in-labour-force'
  | 'public-employees'
  | 'jobs-exposed-to-ai'
  | 'gdp-per-capita'
  | 'gdp-per-capita-growth'
  | 'gdp-growth'
  | 'inflation'
  | 'life-expectancy'
  | 'infant-mortality'
  | 'health-spending'
  | 'poverty'
  | 'homicide-rate'
  | 'women-in-parliament'
  | 'older-people-with-pension'
  | 'population-growth'
  | 'fertility'
  | 'median-age'
  | 'aged-65-and-over'
  | 'co2-per-person'
  | 'electricity-per-person'
  | 'big-mac-price'
  | 'big-macs-per-gdp-per-person'
  | 'gdp-per-capita-ppp'
  | 'household-consumption'
  | 'investment'
  | 'savings'
  | 'government-consumption'
  | 'pension-spending'
  | 'central-government-debt'
  | 'central-government-debt-to-gdp'
  | 'agriculture-share'
  | 'manufacturing-share'
  | 'services-share'
  | 'trade'
  | 'exports'
  | 'foreign-investment'
  | 'remittances'
  | 'high-tech-exports'
  | 'ict-service-exports'
  | 'private-credit'
  | 'market-capitalisation'
  | 'bank-branches'
  | 'atms'
  | 'child-mortality'
  | 'maternal-mortality'
  | 'measles-immunisation'
  | 'tuberculosis'
  | 'undernourishment'
  | 'overweight'
  | 'government-health-spending'
  | 'out-of-pocket-health-spending'
  | 'health-coverage'
  | 'drinking-water'
  | 'sanitation'
  | 'cancer-death-rate'
  | 'suicide-rate'
  | 'alcohol-consumption'
  | 'population-density'
  | 'urban-population'
  | 'adolescent-fertility'
  | 'birth-rate'
  | 'death-rate'
  | 'immigrants'
  | 'aged-0-to-14'
  | 'electricity-access'
  | 'greenhouse-gases-per-person'
  | 'air-pollution'
  | 'freshwater-withdrawals'
  | 'forest-area'
  | 'protected-areas'
  | 'agricultural-land'
  | 'arable-land'
  | 'cereal-yield'
  | 'mobile-subscriptions'
  | 'broadband-subscriptions'
  | 'secure-servers'
  | 'working-age-population'
  | 'old-age-dependency'
  | 'internet-users';

export type IndicatorCategory =
  | 'labour'
  | 'economy'
  | 'trade'
  | 'finance'
  | 'health'
  | 'society'
  | 'population'
  | 'environment'
  | 'energy'
  | 'agriculture'
  | 'technology'
  | 'laws';

export type CollectionId =
  | 'ageing'
  | 'cost-of-living'
  | 'climate-and-energy'
  | 'digital-life'
  | 'work'
  | 'ai-and-society';

export type SectionId =
  | 'size-and-growth'
  | 'prices-and-spending'
  | 'saving-and-investment'
  | 'sectors'
  | 'life-and-deaths'
  | 'illness'
  | 'food-and-alcohol'
  | 'care'
  | 'people-and-places'
  | 'births-and-migration'
  | 'ages';

export type EstimatedShare = 'some' | 'marked' | 'all';

export type KindMark =
  | 'higher-better'
  | 'lower-better'
  | 'world-share'
  | 'some-estimates'
  | 'marked-estimates'
  | 'estimates'
  | 'sparse'
  | 'quarterly';

export type IndicatorMode = 'level' | 'change';

export type ChangeWindow = 1 | 3 | 5 | 10;

export type OutputStyle =
  | 'barrels-a-day'
  | 'cubic-metres'
  | 'coal-tonnes'
  | 'farm-tonnes'
  | 'us-dollars'
  | 'passengers'
  | 'people'
  | 'co2-tonnes'
  | 'articles';

export type AmountStyle = OutputStyle | 'dollar-amount';

export type ValueStyle =
  | 'percent'
  | 'percent-change'
  | 'money'
  | 'international-dollars'
  | 'price'
  | 'years'
  | 'degrees'
  | 'index'
  | 'index-2010'
  | 'index-2015'
  | 'per-100k'
  | 'per-100k-adults'
  | 'per-1000-births'
  | 'per-100k-births'
  | 'per-1000'
  | 'per-1000-women'
  | 'per-100'
  | 'per-100-working-age'
  | 'per-million'
  | 'per-km2'
  | 'litres'
  | 'births'
  | 'tonnes'
  | 'micrograms'
  | 'kg-per-hectare'
  | 'kwh'
  | 'burgers'
  | AmountStyle;

export type GoodDirection = 'up' | 'down';

export interface SequentialScale {
  type: 'sequential';
  thresholds: readonly number[];
}

export interface DivergingScale {
  type: 'diverging';
  thresholds: readonly number[];
  goodDirection: GoodDirection | null;
}

export type StatusRamp = 'brown' | 'green';

export interface StatusScale {
  type: 'status';
  ramp: StatusRamp;
  thresholds: readonly number[];
}

export type IndicatorScale = SequentialScale | DivergingScale | StatusScale;

export interface YearlyTiming {
  type: 'yearly';
}

export interface QuarterlyTiming {
  type: 'quarterly';
}

export interface SparseTiming {
  type: 'sparse';
  spanYears: number;
}

export type IndicatorTiming = YearlyTiming | QuarterlyTiming | SparseTiming;

export type ChangeThresholds = Partial<Record<ChangeWindow, readonly number[]>>;

export interface IndicatorChange {
  valueStyle: ValueStyle;
  goodDirection: GoodDirection | null;
  thresholds: ChangeThresholds;
}

export interface Indicator {
  id: IndicatorId;
  category: IndicatorCategory;
  seriesCode: string;
  timing: IndicatorTiming;
  estimates?: EstimatedShare;
  valueStyle: ValueStyle;
  scale: IndicatorScale;
  statuses?: readonly StatusId[];
  isLevelOnly?: true;
  isChangeOnly?: true;
  reportingFloor?: number;
  fullFrom?: number;
  change: IndicatorChange;
}

export interface IndicatorLens {
  indicator: Indicator;
  windowYears: ChangeWindow | null;
  valueStyle: ValueStyle;
  scale: IndicatorScale;
}

export type SeriesValue = number | null;

export type SeriesSource =
  | 'world-bank'
  | 'ilo-modelled'
  | 'ilostat-quarterly'
  | 'ilostat-social-protection'
  | 'ilostat-public-sector'
  | 'ilostat-ai-exposure'
  | 'oecd-social-spending'
  | 'oecd-health'
  | 'oecd-house-prices'
  | 'ember'
  | 'who-health-estimates'
  | 'bis'
  | 'un-population'
  | 'world-bank-child-mortality'
  | 'world-bank-who'
  | 'world-bank-itu'
  | 'world-bank-edgar'
  | 'world-bank-ipu'
  | 'world-bank-un-population'
  | 'world-bank-un-migrant-stock'
  | 'world-bank-oecd'
  | 'world-bank-ppp'
  | 'world-bank-icao'
  | 'world-bank-imf-oecd'
  | 'world-bank-comtrade'
  | 'world-bank-imf-payments'
  | 'world-bank-imf-credit'
  | 'world-bank-imf-public-debt'
  | 'world-bank-wfe'
  | 'world-bank-imf-access'
  | 'world-bank-maternal-mortality'
  | 'world-bank-who-unicef'
  | 'world-bank-who-tuberculosis'
  | 'world-bank-fao'
  | 'world-bank-who-observatory'
  | 'world-bank-jmp'
  | 'world-bank-fao-population'
  | 'world-bank-un-urbanisation'
  | 'world-bank-ihme'
  | 'world-bank-aquastat'
  | 'world-bank-protected-planet'
  | 'world-bank-netcraft'
  | 'world-bank-nsf'
  | 'world-bank-unodc'
  | 'copernicus'
  | 'eia'
  | 'eia-per-person'
  | 'fao'
  | 'economist'
  | 'economist-per-gdp'
  | 'velasco'
  | 'compiled-laws'
  | 'compiled-medical-rules';

export interface Series {
  code: string;
  name: string;
  source: SeriesSource;
  edition: string | null;
  updated: string;
  periods: Period[];
  values: Record<string, SeriesValue[]>;
  estimates: Record<string, string>;
  breaks: Record<string, string>;
  surveys: Record<string, string>;
  euroArea: Record<string, string>;
  unconfirmedStarts: Record<string, string>;
}

export type SeriesByCode = ReadonlyMap<string, Series>;

export interface PeriodValue {
  period: Period;
  value: SeriesValue;
  isEstimate: boolean;
}

export type NeighbourIndex = ReadonlyMap<string, readonly string[]>;
