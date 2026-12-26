import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { getMessages, type Messages } from '../i18n/messages';
import {
  AGRICULTURAL_LAND_SERIES_CODE,
  AGRICULTURE_SHARE_SERIES_CODE,
  ARABLE_LAND_SERIES_CODE,
  BIG_MAC_PRICE_SERIES_CODE,
  BIG_MACS_PER_GDP_SERIES_CODE,
  BROADBAND_SUBSCRIPTIONS_SERIES_CODE,
  CEREAL_YIELD_SERIES_CODE,
  CO2_EMISSIONS_SERIES_CODE,
  CO2_SERIES_CODE,
  CURRENT_ACCOUNT_SERIES_CODE,
  EXPORTS_SERIES_CODE,
  findIndicator,
  FOREST_AREA_SERIES_CODE,
  GDP_PER_CAPITA_SERIES_CODE,
  INDICATORS,
  GINI_SERIES_CODE,
  GOVERNMENT_CONSUMPTION_SERIES_CODE,
  GREENHOUSE_GASES_SERIES_CODE,
  HOUSEHOLD_CONSUMPTION_SERIES_CODE,
  INVESTMENT_SERIES_CODE,
  MANUFACTURING_SHARE_SERIES_CODE,
  MEDIAN_AGE_SERIES_CODE,
  NET_MIGRATION_SERIES_CODE,
  OVERWEIGHT_SERIES_CODE,
  POPULATION_DENSITY_SERIES_CODE,
  PRIVATE_CREDIT_SERIES_CODE,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  SERIES_CODES,
  SERVICES_SHARE_SERIES_CODE,
  TRADE_SERIES_CODE,
  UNEMPLOYMENT_SERIES_CODE,
  WOMEN_IN_LABOUR_FORCE_SERIES_CODE,
  YOUTH_UNEMPLOYMENT_SERIES_CODE,
} from './catalogue';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { CHANGE_WINDOWS, createChangeLens, createLevelLens, isOutput } from './lens';
import { getCoverage } from './coverage';
import { buildNeighbourIndex, getCountryCodes } from './neighbours';
import { parseSeries } from './parseSeries';
import { getYear, type PeriodSpan } from './periods';
import { searchIndicators } from './searchIndicators';
import type { ChangeWindow, IndicatorId, OutputId, Series } from './types';

function readData(file: string) {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

function readSeries(code: string): Series {
  const series = parseSeries(readData(`indicators/${code}.json`));
  if (series === null) throw new Error(`${code} is malformed`);
  return series;
}

const CODES_WITHOUT_WORLD: readonly string[] = [
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  GINI_SERIES_CODE,
  CURRENT_ACCOUNT_SERIES_CODE,
  NET_MIGRATION_SERIES_CODE,
  BIG_MAC_PRICE_SERIES_CODE,
  BIG_MACS_PER_GDP_SERIES_CODE,
];
const CODES_WITH_LATE_WORLD: readonly string[] = [
  HOUSEHOLD_CONSUMPTION_SERIES_CODE,
  SERVICES_SHARE_SERIES_CODE,
  OVERWEIGHT_SERIES_CODE,
  POPULATION_DENSITY_SERIES_CODE,
  FOREST_AREA_SERIES_CODE,
  AGRICULTURAL_LAND_SERIES_CODE,
  ARABLE_LAND_SERIES_CODE,
  CEREAL_YIELD_SERIES_CODE,
];
const CODES_WHERE_ZERO_IS_MISSING: readonly string[] = [
  INVESTMENT_SERIES_CODE,
  GOVERNMENT_CONSUMPTION_SERIES_CODE,
  AGRICULTURE_SHARE_SERIES_CODE,
  MANUFACTURING_SHARE_SERIES_CODE,
  SERVICES_SHARE_SERIES_CODE,
  TRADE_SERIES_CODE,
  EXPORTS_SERIES_CODE,
  BROADBAND_SUBSCRIPTIONS_SERIES_CODE,
];

const EN = getMessages('en');
const topology: WorldTopology = readData('world.topo.json');
const countryCodes = getCountryCodes(topology);

const MIN_COUNTRIES_WITHOUT_OUTPUT: Record<OutputId, number> = {
  'oil-production': 90,
  'gas-production': 90,
  'coal-production': 90,
  'wheat-production': 60,
  'rice-production': 70,
  'soybean-production': 80,
  'coffee-production': 100,
  'beef-production': 0,
  gdp: 0,
  'air-passengers': 0,
  population: 0,
  'co2-emissions': 0,
  'scientific-articles': 0,
};
const ENERGY_OUTPUTS: readonly OutputId[] = ['oil-production', 'gas-production', 'coal-production'];
const FARM_OUTPUTS: readonly OutputId[] = [
  'wheat-production',
  'rice-production',
  'soybean-production',
  'coffee-production',
  'beef-production',
];
const TOTALS: readonly OutputId[] = [
  'gdp',
  'air-passengers',
  'population',
  'co2-emissions',
  'scientific-articles',
];
const OUTPUTS: readonly OutputId[] = [...ENERGY_OUTPUTS, ...FARM_OUTPUTS, ...TOTALS];
const FARM_LAND: readonly IndicatorId[] = ['agricultural-land', 'arable-land', 'cereal-yield'];
const ENVIRONMENT: readonly IndicatorId[] = [
  'co2-emissions',
  'co2-per-person',
  'greenhouse-gases-per-person',
  'air-pollution',
  'freshwater-withdrawals',
  'forest-area',
  'protected-areas',
];
const TECHNOLOGY: readonly IndicatorId[] = [
  'internet-users',
  'mobile-subscriptions',
  'broadband-subscriptions',
  'secure-servers',
  'scientific-articles',
];
const MAX_BAND_SHARE = 0.4;
const MAX_LEVEL_BAND_SHARES: Partial<Record<IndicatorId, number>> = {
  'soybean-production': 0.5,
  'electricity-access': 0.6,
};
const MAX_CHANGE_BAND_SHARES: Partial<Record<IndicatorId, number>> = {
  'freshwater-withdrawals': 0.5,
};
const MIN_SUM_OF_SHARES: Partial<Record<OutputId, number>> = { 'co2-emissions': 95 };
const FEWER_WINDOWS: Partial<Record<IndicatorId, readonly ChangeWindow[]>> = {
  'unemployment-quarterly': [1],
  'women-in-parliament': [3, 5, 10],
  'population-growth': [3, 5, 10],
  'measles-immunisation': [3, 5, 10],
  'drinking-water': [3, 5, 10],
  sanitation: [3, 5, 10],
  'electricity-access': [10],
  'freshwater-withdrawals': [10],
  'forest-area': [3, 5, 10],
  'protected-areas': [3, 5, 10],
  'agricultural-land': [3, 5, 10],
  'arable-land': [10],
};
const RECENT_YEAR = 2023;
const EARLIER_LATEST_YEARS: Partial<Record<IndicatorId, number>> = {
  overweight: 2022,
  'suicide-rate': 2021,
  'alcohol-consumption': 2020,
  'freshwater-withdrawals': 2022,
};

function listChanges(): [IndicatorId, ChangeWindow][] {
  return INDICATORS.flatMap(({ id, change }) =>
    CHANGE_WINDOWS.filter((window) => change.thresholds[window]).map(
      (window): [IndicatorId, ChangeWindow] => [id, window],
    ),
  );
}

function viewLevel(id: IndicatorId): IndicatorView {
  const indicator = findIndicator(id)!;
  return buildIndicatorView(createLevelLens(indicator), readSeries(indicator.seriesCode), countryCodes);
}

function viewChange(id: IndicatorId, windowYears: ChangeWindow): IndicatorView {
  const indicator = findIndicator(id)!;
  const lens = createChangeLens(indicator, windowYears);
  return buildIndicatorView(lens, readSeries(indicator.seriesCode), countryCodes);
}

function getLargestBandShare({
  bands,
  withData,
  noOutputCount,
  belowFloorCount,
  repeatedCount,
}: IndicatorView): number {
  const largest = Math.max(...bands.map(({ countryCount }) => countryCount));
  return largest / (withData - noOutputCount - belowFloorCount - repeatedCount);
}

describe('generated snapshot', () => {
  it.each(SERIES_CODES)('has a valid file for %s', (code) => {
    const series = readSeries(code);
    expect(series.code).toBe(code);
    expect(series.periods).toEqual([...series.periods].sort());
    expect('WLD' in series.values).toBe(!CODES_WITHOUT_WORLD.includes(code));
  });

  it.each(INDICATORS)('builds a view of $id', (indicator) => {
    const view = viewLevel(indicator.id);
    const minShare = indicator.timing.type === 'yearly' ? 0.5 : 0.25;
    expect(getYear(view.span.to)).toBeGreaterThanOrEqual(
      EARLIER_LATEST_YEARS[indicator.id] ?? RECENT_YEAR,
    );
    expect(view.withData).toBeGreaterThan(countryCodes.length * minShare);
    expect(view.withData + view.withoutData).toBe(countryCodes.length);
    expect(view.bands.filter((band) => band.countryCount === 0).length).toBeLessThanOrEqual(1);
    const hasWorldFigure = ![...CODES_WITHOUT_WORLD, ...CODES_WITH_LATE_WORLD].includes(
      indicator.seriesCode,
    );
    expect(view.world !== null).toBe(hasWorldFigure && !isOutput(indicator));
    expect(view.worldOutput !== null).toBe(isOutput(indicator));
  });

  it.each(listChanges())('spreads the change of %s over %i years across the bands', (id, windowYears) => {
    const view = viewChange(id, windowYears);
    expect(view.withData).toBeGreaterThan(50);
    const maxShare = MAX_CHANGE_BAND_SHARES[id] ?? MAX_BAND_SHARE;
    expect(getLargestBandShare(view)).toBeLessThanOrEqual(maxShare);
  });

  it.each<IndicatorId>([
    ...OUTPUTS,
    'gdp-per-capita-ppp',
    'big-mac-price',
    'big-macs-per-gdp-per-person',
    'household-consumption',
    'investment',
    'savings',
    'government-consumption',
    'agriculture-share',
    'manufacturing-share',
    'services-share',
    'trade',
    'exports',
    'foreign-investment',
    'current-account',
    'remittances',
    'high-tech-exports',
    'ict-service-exports',
    'private-credit',
    'market-capitalisation',
    'bank-branches',
    'atms',
    'electricity-per-person',
    'co2-per-person',
    'population-growth',
    'child-mortality',
    'maternal-mortality',
    'measles-immunisation',
    'tuberculosis',
    'undernourishment',
    'overweight',
    'out-of-pocket-health-spending',
    'drinking-water',
    'sanitation',
    'suicide-rate',
    'alcohol-consumption',
    'population-density',
    'urban-population',
    'adolescent-fertility',
    'birth-rate',
    'death-rate',
    'net-migration',
    'aged-0-to-14',
    'electricity-access',
    'greenhouse-gases-per-person',
    'air-pollution',
    'freshwater-withdrawals',
    'forest-area',
    'protected-areas',
    'agricultural-land',
    'arable-land',
    'cereal-yield',
    'mobile-subscriptions',
    'broadband-subscriptions',
    'secure-servers',
    'working-age-population',
    'old-age-dependency',
  ])('spreads the level of %s across the bands', (id) => {
    const maxShare = MAX_LEVEL_BAND_SHARES[id] ?? MAX_BAND_SHARE;
    expect(getLargestBandShare(viewLevel(id))).toBeLessThanOrEqual(maxShare);
  });

  it.each(OUTPUTS)('tells the producers of %s from the countries that produce none', (id) => {
    const { measurements, noOutputCount, withData, worldOutput } = viewLevel(id);
    const shares = [...measurements.values()].map(({ output }) => output?.worldShare ?? 0);
    const total = shares.reduce((sum, share) => sum + share, 0);
    expect(withData - noOutputCount).toBeGreaterThan(50);
    expect(noOutputCount).toBeGreaterThanOrEqual(MIN_COUNTRIES_WITHOUT_OUTPUT[id]);
    expect(worldOutput).toBeGreaterThan(0);
    expect(total).toBeGreaterThan(MIN_SUM_OF_SHARES[id] ?? 98);
    expect(total).toBeLessThan(100.5);
  });

  it.each(OUTPUTS)('puts every start and stop of %s in the outermost bands', (id) => {
    for (const windowYears of CHANGE_WINDOWS) {
      const { bands, measurements, getFill } = viewChange(id, windowYears);
      for (const [iso3, { output }] of measurements) {
        if (output?.state === 'started') expect(getFill(iso3).color).toBe(bands.at(-1)?.color);
        if (output?.state === 'stopped') expect(getFill(iso3).color).toBe(bands[0].color);
      }
    }
  });

  it.each<[OutputId, string[]]>([
    ['wheat-production', ['CHN', 'IND', 'RUS']],
    ['rice-production', ['IND', 'CHN', 'BGD']],
    ['soybean-production', ['BRA', 'USA', 'ARG']],
    ['coffee-production', ['BRA', 'VNM', 'COL']],
    ['beef-production', ['USA', 'BRA', 'CHN']],
  ])('has the largest producers of %s', (id, producers) => {
    const { measurements } = buildIndicatorView(
      createLevelLens(findIndicator(id)!),
      readSeries(id),
      countryCodes,
      '2024',
    );
    const ranked = [...measurements].sort(([, a], [, b]) => b.value - a.value);
    expect(ranked.slice(0, 3).map(([iso3]) => iso3)).toEqual(producers);
  });

  it('tells a country without a crop from one with a gap in its figures', () => {
    const { source, periods, values } = readSeries('coffee-production');
    const index = periods.indexOf('2024');
    expect(source).toBe('fao');
    expect(values.PRT[index]).toBe(0);
    expect(values.NIC[index - 1]).toBeGreaterThan(0);
    expect(values.NIC[index]).toBeNull();
    expect(values.GRL).toBeUndefined();
  });

  it.each(CODES_WHERE_ZERO_IS_MISSING)('has no zero in %s, where one stands for a missing figure', (code) => {
    expect(Object.values(readSeries(code).values).flat()).not.toContain(0);
  });

  it.each<[string, number]>([
    [CO2_SERIES_CODE, 0.02],
    [GREENHOUSE_GASES_SERIES_CODE, 0.4],
    [CO2_EMISSIONS_SERIES_CODE, 0.001],
  ])('leaves out the emissions of %s too low to be real', (code, lowest) => {
    const { values } = readSeries(code);
    const figures = Object.values(values).flat().filter((value) => value !== null);
    expect(Math.min(...figures)).toBeGreaterThanOrEqual(lowest);
  });

  it('leaves the same territories out of every emissions series', () => {
    const [codes, ...others] = [
      CO2_SERIES_CODE,
      GREENHOUSE_GASES_SERIES_CODE,
      CO2_EMISSIONS_SERIES_CODE,
    ].map((code) => Object.keys(readSeries(code).values));
    for (const other of others) expect(other).toEqual(codes);
  });

  it.each<[IndicatorId, number]>([
    ['electricity-access', 120],
    ['drinking-water', 30],
    ['sanitation', 15],
  ])('shares the first place of %s among the countries that show 100%%', (id, minCountries) => {
    const values = [...viewLevel(id).measurements.values()].map(({ value }) => value);
    const shownAsFull = values.filter((value) => value.toFixed(1) === '100.0');
    expect(shownAsFull.length).toBeGreaterThanOrEqual(minCountries);
    expect(shownAsFull.every((value) => value === 100)).toBe(true);
  });

  it('leaves out the private credit too high to be real', () => {
    const { values } = readSeries(PRIVATE_CREDIT_SERIES_CODE);
    const figures = Object.values(values).flat().filter((value) => value !== null);
    expect(Math.max(...figures)).toBeLessThan(400);
  });

  it.each(INDICATORS)('supports every window the catalogue gives $id', (indicator) => {
    const { windows } = getCoverage(indicator, readSeries(indicator.seriesCode), countryCodes);
    expect(windows).toEqual(FEWER_WINDOWS[indicator.id] ?? CHANGE_WINDOWS);
  });

  it('has a plausible unemployment rate for Brazil', () => {
    const brazil = viewLevel('unemployment').measurements.get('BRA')?.value;
    expect(brazil).toBeGreaterThan(0);
    expect(brazil).toBeLessThan(100);
  });

  it('keeps the published precision, so countries near a threshold stay in their band', () => {
    expect(readSeries(UNEMPLOYMENT_SERIES_CODE).values.BRA).toContain(9.231);
    expect(readSeries('SP.DYN.LE00.IN').values.PYF).toContain(83.195);
  });

  it.each<[IndicatorId, PeriodSpan]>([
    ['poverty', { from: '2019', to: '2025' }],
    ['inequality', { from: '2019', to: '2025' }],
    ['homicide-rate', { from: '2020', to: '2023' }],
  ])('shows the latest figure of most countries for %s', (id, span) => {
    const view = viewLevel(id);
    expect(view.span).toEqual(span);
    expect(view.withData).toBeGreaterThanOrEqual(110);
  });

  it('repeats the euro-area price in its members and counts it once', () => {
    const { euroArea, periods, values } = readSeries(BIG_MAC_PRICE_SERIES_CODE);
    const { withData, repeatedCount, span } = viewLevel('big-mac-price');
    expect(span).toEqual({ from: '2024', to: '2025' });
    expect([withData, repeatedCount]).toEqual([73, 19]);
    expect(Object.keys(euroArea)).toHaveLength(20);
    expect(values.DEU).toEqual(values.FRA);
    expect(values.HRV.findIndex((price) => price !== null)).toBe(periods.indexOf('2023'));
    expect(values.TWN[periods.indexOf('2025')]).toBeGreaterThan(0);
    expect(readSeries(BIG_MACS_PER_GDP_SERIES_CODE).values.TWN).toBeUndefined();
  });

  it('divides the GDP per person of each country by its price', () => {
    const [gdp, prices, burgers] = [
      GDP_PER_CAPITA_SERIES_CODE,
      BIG_MAC_PRICE_SERIES_CODE,
      BIG_MACS_PER_GDP_SERIES_CODE,
    ].map(readSeries);
    const index = burgers.periods.indexOf('2024');
    for (const iso3 of ['BRA', 'DEU', 'USA']) {
      const expected = gdp.values[iso3][index]! / prices.values[iso3][index]!;
      expect(burgers.values[iso3][index]).toBeCloseTo(expected, 1);
    }
  });

  it('shows a figure newer than the reference year', () => {
    expect(viewLevel('poverty').measurements.get('ECU')?.period).toBe('2025');
  });

  it('keeps the estimates of the median age and no projections', () => {
    const { periods, values } = readSeries(MEDIAN_AGE_SERIES_CODE);
    expect(values.BRA[periods.indexOf('2023')]).toBe(33.942);
    expect(values.XKX[periods.indexOf('2023')]).not.toBeNull();
    expect(Object.values(values).every((row) => row[periods.indexOf('2024')] === null)).toBe(true);
  });

  it('flags imputed unemployment and nothing else', () => {
    const { periods, estimates } = readSeries(UNEMPLOYMENT_SERIES_CODE);
    expect(estimates.BRA[periods.indexOf('2022')]).toBe('0');
    expect(estimates.CHN[periods.indexOf('2022')]).toBe('1');
    expect(readSeries(QUARTERLY_UNEMPLOYMENT_SERIES_CODE).estimates).toEqual({});
  });

  it.each<[string, string, string]>([
    [YOUTH_UNEMPLOYMENT_SERIES_CODE, 'BRA', 'CHN'],
    [WOMEN_IN_LABOUR_FORCE_SERIES_CODE, 'BRA', 'CHN'],
  ])('tells the survey figures of %s from the estimates', (code, surveyed, imputed) => {
    const { source, edition, periods, estimates } = readSeries(code);
    expect([source, edition !== null]).toEqual(['ilo-modelled', true]);
    expect(estimates[surveyed][periods.indexOf('2024')]).toBe('0');
    expect(estimates[imputed][periods.indexOf('2024')]).toBe('1');
  });

  it.each<[IndicatorId, string, number]>([
    ['youth-unemployment', '2025', 175],
    ['women-in-labour-force', '2025', 175],
    ['infant-mortality', '2024', 190],
    ['health-spending', '2023', 185],
    ['women-in-parliament', '2025', 180],
    ['aged-65-and-over', '2025', 210],
    ['co2-per-person', '2024', 190],
    ['population-growth', '2025', 210],
    ['oil-production', '2025', 205],
    ['gas-production', '2025', 205],
    ['coal-production', '2025', 205],
    ['electricity-per-person', '2025', 195],
    ['wheat-production', '2024', 185],
    ['rice-production', '2024', 185],
    ['soybean-production', '2024', 185],
    ['coffee-production', '2024', 185],
    ['beef-production', '2024', 185],
    ['internet-users', '2024', 175],
    ['gdp', '2025', 195],
    ['gdp-per-capita-ppp', '2025', 190],
    ['big-mac-price', '2025', 73],
    ['big-macs-per-gdp-per-person', '2025', 72],
    ['household-consumption', '2025', 145],
    ['investment', '2025', 150],
    ['savings', '2024', 150],
    ['government-consumption', '2025', 150],
    ['agriculture-share', '2025', 170],
    ['manufacturing-share', '2025', 150],
    ['services-share', '2025', 170],
    ['air-passengers', '2023', 145],
    ['trade', '2025', 160],
    ['exports', '2025', 160],
    ['foreign-investment', '2025', 190],
    ['current-account', '2025', 150],
    ['remittances', '2025', 145],
    ['high-tech-exports', '2024', 144],
    ['ict-service-exports', '2025', 145],
    ['private-credit', '2024', 144],
    ['market-capitalisation', '2025', 70],
    ['bank-branches', '2024', 145],
    ['atms', '2024', 145],
    ['child-mortality', '2024', 190],
    ['maternal-mortality', '2023', 190],
    ['measles-immunisation', '2024', 185],
    ['tuberculosis', '2024', 200],
    ['undernourishment', '2024', 160],
    ['overweight', '2022', 190],
    ['out-of-pocket-health-spending', '2023', 185],
    ['drinking-water', '2024', 195],
    ['sanitation', '2024', 185],
    ['suicide-rate', '2021', 180],
    ['alcohol-consumption', '2020', 180],
    ['population', '2025', 210],
    ['population-density', '2024', 210],
    ['urban-population', '2025', 210],
    ['adolescent-fertility', '2024', 210],
    ['birth-rate', '2024', 210],
    ['death-rate', '2024', 210],
    ['net-migration', '2025', 210],
    ['aged-0-to-14', '2025', 210],
    ['electricity-access', '2024', 210],
    ['co2-emissions', '2024', 190],
    ['greenhouse-gases-per-person', '2024', 190],
    ['air-pollution', '2023', 195],
    ['freshwater-withdrawals', '2022', 170],
    ['forest-area', '2024', 205],
    ['protected-areas', '2025', 205],
    ['agricultural-land', '2024', 205],
    ['arable-land', '2024', 200],
    ['cereal-yield', '2024', 170],
    ['mobile-subscriptions', '2025', 144],
    ['broadband-subscriptions', '2024', 155],
    ['secure-servers', '2024', 210],
    ['scientific-articles', '2023', 190],
    ['working-age-population', '2025', 210],
    ['old-age-dependency', '2025', 210],
  ])('shows %s in its latest well-covered year', (id, year, minCountries) => {
    const { span, withData } = viewLevel(id);
    expect(getYear(span.to)).toBeGreaterThanOrEqual(Number(year));
    expect(withData).toBeGreaterThanOrEqual(minCountries);
  });

  it('tells the surveys of a merged quarterly series apart', () => {
    const { surveys, breaks, values } = readSeries(QUARTERLY_UNEMPLOYMENT_SERIES_CODE);
    expect(Object.values(surveys).every((marks) => marks.includes('A') && marks.includes('B'))).toBe(true);
    expect(Object.keys(surveys).length).toBeLessThan(Object.keys(values).length / 4);
    expect(breaks.USA).toContain('1');
  });

  it('knows the land borders of the real map', () => {
    const neighbours = buildNeighbourIndex(topology);
    expect(neighbours.get('PRT')).toEqual(['ESP']);
    expect(neighbours.get('BRA')).toContain('ARG');
    expect(neighbours.get('ISL')).toEqual([]);
  });
});

describe('searchIndicators', () => {
  it('matches name and category without case, and then the descriptions', () => {
    expect(searchIndicators(EN, 'LABOUR').map(({ id }) => id)).toEqual([
      'unemployment',
      'unemployment-quarterly',
      'youth-unemployment',
      'women-in-labour-force',
    ]);
    expect(searchIndicators(EN, 'unemployment quarter').map(({ id }) => id)).toEqual([
      'unemployment-quarterly',
    ]);
    expect(searchIndicators(EN, ' life health ').map(({ id }) => id)).toEqual(['life-expectancy']);
    expect(searchIndicators(EN, 'health').map(({ id }) => id)).toEqual([
      'life-expectancy',
      'infant-mortality',
      'child-mortality',
      'maternal-mortality',
      'measles-immunisation',
      'tuberculosis',
      'undernourishment',
      'overweight',
      'health-spending',
      'out-of-pocket-health-spending',
      'drinking-water',
      'sanitation',
      'suicide-rate',
      'alcohol-consumption',
    ]);
    expect(searchIndicators(EN, 'society').map(({ id }) => id)).toEqual([
      'poverty',
      'inequality',
      'homicide-rate',
      'women-in-parliament',
    ]);
    expect(searchIndicators(EN, 'population').map(({ id }) => id)).toEqual([
      'population',
      'population-growth',
      'population-density',
      'urban-population',
      'fertility',
      'adolescent-fertility',
      'birth-rate',
      'death-rate',
      'net-migration',
      'median-age',
      'aged-0-to-14',
      'working-age-population',
      'aged-65-and-over',
      'old-age-dependency',
      'undernourishment',
      'drinking-water',
      'sanitation',
      'electricity-access',
      'internet-users',
    ]);
    expect(searchIndicators(EN, 'environment').map(({ id }) => id)).toEqual(ENVIRONMENT);
    expect(searchIndicators(EN, 'energy').map(({ id }) => id)).toEqual([
      ...ENERGY_OUTPUTS,
      'electricity-per-person',
      'electricity-access',
      'undernourishment',
      'co2-emissions',
    ]);
    expect(searchIndicators(EN, 'agriculture').map(({ id }) => id)).toEqual([
      'agriculture-share',
      ...FARM_OUTPUTS,
      ...FARM_LAND,
    ]);
    expect(searchIndicators(EN, 'technology').map(({ id }) => id)).toEqual([
      'high-tech-exports',
      'ict-service-exports',
      ...TECHNOLOGY,
    ]);
    expect(searchIndicators(EN, '')).toHaveLength(INDICATORS.length);
    expect(searchIndicators(EN, 'xyz')).toEqual([]);
  });

  it('ignores accents and still knows the English terms in every language', () => {
    const [portuguese, spanish] = [getMessages('pt-BR'), getMessages('es')];
    const find = (messages: Messages, query: string) =>
      searchIndicators(messages, query).map(({ id }) => id);
    const inflation = ['inflation', 'gdp-per-capita-growth', 'gdp-growth'];
    expect(find(portuguese, 'inflacao')).toEqual(inflation);
    expect(find(portuguese, 'INFLAÇÃO')).toEqual(inflation);
    expect(find(spanish, 'inflacion')).toEqual(inflation);
    expect(find(portuguese, 'inflation')).toEqual(['inflation']);
    expect(find(spanish, 'gdp crecimiento')).toEqual(['gdp-per-capita-growth', 'gdp-growth']);
    expect(find(portuguese, 'homicidios')).toEqual(['homicide-rate']);
    expect(find(spanish, 'natalidad')).toEqual(['fertility', 'birth-rate']);
    expect(find(portuguese, 'saude expectativa')).toEqual(['life-expectancy']);
    expect(find(portuguese, 'meio ambiente')).toEqual(ENVIRONMENT);
    expect(find(portuguese, 'petroleo')).toEqual(['oil-production']);
    expect(find(spanish, 'carbon mineria')).toEqual(['coal-production']);
    const farming = ['agriculture-share', ...FARM_OUTPUTS, ...FARM_LAND];
    expect(find(portuguese, 'agropecuaria')).toEqual([...farming, 'co2-emissions']);
    expect(find(spanish, 'ganaderia')).toEqual(farming);
    expect(find(portuguese, 'cafe')).toEqual(['coffee-production']);
    expect(find(spanish, 'vacuno')).toEqual(['beef-production']);
    expect(find(spanish, 'tecnologia')).toEqual([
      'high-tech-exports',
      'ict-service-exports',
      ...TECHNOLOGY,
    ]);
    expect(find(portuguese, 'mulheres')).toEqual([
      'women-in-labour-force',
      'maternal-mortality',
      'women-in-parliament',
      'adolescent-fertility',
    ]);
    expect(find(spanish, 'desempleo juvenil')).toEqual(['youth-unemployment']);
    expect(find(EN, 'inflacao')).toEqual([]);
  });
});
