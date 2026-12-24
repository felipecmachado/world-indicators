import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { getMessages, type Messages } from '../i18n/messages';
import {
  findIndicator,
  INDICATORS,
  GINI_SERIES_CODE,
  MEDIAN_AGE_SERIES_CODE,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  SERIES_CODES,
  UNEMPLOYMENT_SERIES_CODE,
} from './catalogue';
import { buildIndicatorView, type IndicatorView } from './indicatorView';
import { CHANGE_WINDOWS, createChangeLens, createLevelLens } from './lens';
import { getCoverage } from './coverage';
import { buildNeighbourIndex, getCountryCodes } from './neighbours';
import { parseSeries } from './parseSeries';
import { getYear, type PeriodSpan } from './periods';
import { searchIndicators } from './searchIndicators';
import type { ChangeWindow, IndicatorId, Series } from './types';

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
];

const EN = getMessages('en');
const topology: WorldTopology = readData('world.topo.json');
const countryCodes = getCountryCodes(topology);

const MAX_BAND_SHARE = 0.4;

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
    expect(getYear(view.span.to)).toBeGreaterThanOrEqual(2023);
    expect(view.withData).toBeGreaterThan(countryCodes.length * minShare);
    expect(view.withData + view.withoutData).toBe(countryCodes.length);
    expect(view.bands.filter((band) => band.countryCount === 0).length).toBeLessThanOrEqual(1);
    expect(view.world !== null).toBe(!CODES_WITHOUT_WORLD.includes(indicator.seriesCode));
  });

  it.each(listChanges())('spreads the change of %s over %i years across the bands', (id, windowYears) => {
    const { bands, withData } = viewChange(id, windowYears);
    const largest = Math.max(...bands.map(({ countryCount }) => countryCount));
    expect(withData).toBeGreaterThan(50);
    expect(largest / withData).toBeLessThanOrEqual(MAX_BAND_SHARE);
  });

  it.each(INDICATORS)('supports every window the catalogue gives $id', (indicator) => {
    const { windows } = getCoverage(indicator, readSeries(indicator.seriesCode), countryCodes);
    expect(windows).toEqual(indicator.id === 'unemployment-quarterly' ? [1] : CHANGE_WINDOWS);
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
  it('matches name and category without case', () => {
    expect(searchIndicators(EN, 'LABOUR').map(({ id }) => id)).toEqual([
      'unemployment',
      'unemployment-quarterly',
    ]);
    expect(searchIndicators(EN, 'unemployment quarter').map(({ id }) => id)).toEqual([
      'unemployment-quarterly',
    ]);
    expect(searchIndicators(EN, ' life health ').map(({ id }) => id)).toEqual(['life-expectancy']);
    expect(searchIndicators(EN, 'society').map(({ id }) => id)).toEqual([
      'poverty',
      'inequality',
      'homicide-rate',
    ]);
    expect(searchIndicators(EN, 'population').map(({ id }) => id)).toEqual(['fertility', 'median-age']);
    expect(searchIndicators(EN, '')).toHaveLength(INDICATORS.length);
    expect(searchIndicators(EN, 'xyz')).toEqual([]);
  });

  it('ignores accents and still knows the English terms in every language', () => {
    const [portuguese, spanish] = [getMessages('pt-BR'), getMessages('es')];
    const find = (messages: Messages, query: string) =>
      searchIndicators(messages, query).map(({ id }) => id);
    const inflation = ['inflation'];
    expect(find(portuguese, 'inflacao')).toEqual(inflation);
    expect(find(portuguese, 'INFLAÇÃO')).toEqual(inflation);
    expect(find(spanish, 'inflacion')).toEqual(inflation);
    expect(find(portuguese, 'inflation')).toEqual(inflation);
    expect(find(spanish, 'gdp crecimiento')).toEqual(['gdp-per-capita-growth', 'gdp-growth']);
    expect(find(portuguese, 'homicidios')).toEqual(['homicide-rate']);
    expect(find(spanish, 'natalidad')).toEqual(['fertility']);
    expect(find(portuguese, 'saude expectativa')).toEqual(['life-expectancy']);
    expect(find(EN, 'inflacao')).toEqual([]);
  });
});
