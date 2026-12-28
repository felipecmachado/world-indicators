import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { makeLevel, makeSeries, makeTrend, TREND_SCALE } from './fixtures';
import {
  formatAxisValue,
  formatChange,
  formatChangeSize,
  formatRangeStart,
  formatShownValue,
  formatPopulation,
  formatSource,
  formatThreshold,
  formatTick,
  formatValue,
  formatWithUnit,
  getAxisUnit,
  getPeriodLabel,
} from './format';
import type { IndicatorLens } from './types';

const EN = getMessages('en');
const LANGUAGES = [EN, getMessages('pt-BR'), getMessages('es')];
const MONEY = makeLevel({ valueStyle: 'money' });

describe('format', () => {
  it('formats values by style in each language', () => {
    const format = (value: number, style: 'percent' | 'money' | 'price' | 'years') =>
      LANGUAGES.map((messages) => formatValue(messages, value, style));
    expect(format(5.978, 'percent')).toEqual(['6.0%', '6,0%', '6,0\u00a0%']);
    expect(format(-0.52, 'percent')).toEqual(['−0.5%', '−0,5%', '−0,5\u00a0%']);
    expect(format(10295.3, 'money')).toEqual(['US$10,295', 'US$\u00a010.295', 'US$\u00a010.295']);
    expect(format(1500, 'money')).toEqual(['US$1,500', 'US$\u00a01.500', 'US$\u00a01500']);
    expect(format(6.915, 'price')).toEqual(['US$6.92', 'US$\u00a06,92', 'US$\u00a06,92']);
    expect(format(5, 'price')).toEqual(['US$5.00', 'US$\u00a05,00', 'US$\u00a05,00']);
    expect(format(76.02, 'years')).toEqual(['76.0 years', '76,0 anos', '76,0 años']);
  });

  it('names the unit of a value in a sentence', () => {
    const births = makeLevel({ valueStyle: 'births' });
    const homicides = makeLevel({ valueStyle: 'per-100k' });
    const deaths = makeLevel({ valueStyle: 'per-1000-births' });
    const emissions = makeLevel({ valueStyle: 'tonnes' });
    const format = ({ indicator }: IndicatorLens, value: number) =>
      LANGUAGES.map((messages) => formatWithUnit(messages, indicator, value));
    expect(format(births, 1.614)).toEqual([
      '1.61 births per woman',
      '1,61 filho por mulher',
      '1,61 hijos por mujer',
    ]);
    expect(format(births, 1.996)[1]).toBe('2,00 filhos por mulher');
    expect(format(makeLevel({ valueStyle: 'burgers' }), 14_978.6)).toEqual([
      '14,979 burgers',
      '14.979 hambúrgueres',
      '14.979 hamburguesas',
    ]);
    expect(format(homicides, 19.28)).toEqual([
      '19.3 per 100,000 people',
      '19,3 por 100 mil habitantes',
      '19,3 por cada 100.000 habitantes',
    ]);
    expect(format(deaths, 12.4)).toEqual([
      '12.4 per 1,000 live births',
      '12,4 por mil nascidos vivos',
      '12,4 por cada 1000 nacidos vivos',
    ]);
    expect(format(makeLevel({ valueStyle: 'per-100k-adults' }), 12.34)).toEqual([
      '12.3 per 100,000 adults',
      '12,3 por 100 mil adultos',
      '12,3 por cada 100.000 adultos',
    ]);
    expect(format(makeLevel({ valueStyle: 'per-100k-births' }), 66.7)).toEqual([
      '67 per 100,000 live births',
      '67 por 100 mil nascidos vivos',
      '67 por cada 100.000 nacidos vivos',
    ]);
    expect(format(makeLevel({ valueStyle: 'per-1000' }), 12.14)).toEqual([
      '12.1 per 1,000 people',
      '12,1 por mil habitantes',
      '12,1 por cada 1000 habitantes',
    ]);
    expect(format(makeLevel({ valueStyle: 'per-1000-women' }), 41.5)).toEqual([
      '41.5 per 1,000 women',
      '41,5 por mil mulheres',
      '41,5 por cada 1000 mujeres',
    ]);
    expect(format(makeLevel({ valueStyle: 'per-km2' }), 25.4)).toEqual([
      '25.4 people per km²',
      '25,4 pessoas por km²',
      '25,4 personas por km²',
    ]);
    expect(format(makeLevel({ valueStyle: 'litres' }), 7.7)).toEqual([
      '7.7 litres',
      '7,7 litros',
      '7,7 litros',
    ]);
    expect(format(makeLevel({ valueStyle: 'litres' }), 1.5)[1]).toBe('1,5 litro');
    expect(format(emissions, 1.99)).toEqual(['1.99 tonnes', '1,99 tonelada', '1,99 toneladas']);
    expect(format(emissions, 1.996)[1]).toBe('2,00 toneladas');
    expect(format(makeLevel({ valueStyle: 'index' }), 50.3)).toEqual(['50.3', '50,3', '50,3']);
  });

  it('shows degrees in every language, below zero too', () => {
    expect(LANGUAGES.map((messages) => formatValue(messages, -2.38, 'degrees'))).toEqual([
      '−2.4\u00a0°C',
      '−2,4\u00a0°C',
      '−2,4\u00a0°C',
    ]);
    const twoSided = makeLevel({ valueStyle: 'degrees', scale: TREND_SCALE });
    expect(formatShownValue(EN, twoSided, 1.12)).toBe('+1.1\u00a0°C');
    expect(formatRangeStart(EN, 14.63, 'degrees')).toBe('14.6');
    expect(formatChange(EN, 0.36, 'degrees')).toBe('+0.4');
    expect(formatChangeSize(EN, -0.36, 'degrees')).toBe('0.4 °C');
  });

  it('signs changes and never signs a zero', () => {
    expect(formatChange(EN, -3.27, 'percent')).toBe('−3.3');
    expect(formatChange(EN, 1.2, 'years')).toBe('+1.2');
    expect(formatChange(EN, -1200, 'money')).toBe('−US$1,200');
    expect(formatChange(EN, 15.43, 'percent-change')).toBe('+15.4%');
    expect(formatChange(EN, -0.04, 'percent')).toBe('0.0');
    expect(formatChange(EN, 0, 'percent')).toBe('0.0');
  });

  it('signs a growth rate and keeps its percent sign', () => {
    const growth = makeLevel({ scale: TREND_SCALE });
    expect(formatShownValue(EN, growth, 2.14)).toBe('+2.1%');
    expect(formatShownValue(EN, makeTrend(), 2.14)).toBe('+2.1');
    expect(formatShownValue(EN, makeLevel(), 2.14)).toBe('2.1%');
  });

  it('formats thresholds, compact ticks and axis values', () => {
    const ticks = LANGUAGES.map((messages) =>
      [1500, 50000].map((value) => formatTick(messages, MONEY, value)),
    );
    expect(ticks).toEqual([
      ['1.5k', '50k'],
      ['1,5\u00a0mil', '50\u00a0mil'],
      ['1,5\u00a0mil', '50\u00a0mil'],
    ]);
    expect([-2, 0.25].map((value) => formatTick(EN, makeTrend(), value))).toEqual(['−2', '+0.25']);
    expect(formatThreshold(EN, MONEY, 1500)).toBe('US$1,500');
    expect(LANGUAGES.map((messages) => formatAxisValue(messages, 12_500, 'money', getAxisUnit(messages, 'money', 12_500)))).toEqual([
      'US$12.5k',
      'US$\u00a012,5\u00a0mil',
      'US$\u00a012,5\u00a0mil',
    ]);
  });

  it('scales an amount of dollars, its thresholds and its ticks', () => {
    const debt = makeLevel({ valueStyle: 'dollar-amount' });
    const format = (write: (messages: (typeof LANGUAGES)[number], value: number) => string) =>
      LANGUAGES.map((messages) => [10e9, 1e12].map((value) => write(messages, value)));
    expect(format((messages, value) => formatTick(messages, debt, value))).toEqual([
      ['10B', '1T'],
      ['10\u00a0bi', '1\u00a0tri'],
      ['10\u00a0mM', '1\u00a0billón'],
    ]);
    expect(format((messages, value) => formatThreshold(messages, debt, value))).toEqual([
      ['US$10 billion', 'US$1 trillion'],
      ['US$\u00a010 bilhões', 'US$\u00a01 trilhão'],
      ['US$\u00a010 mil millones', 'US$\u00a01 billón'],
    ]);
    expect(formatWithUnit(EN, debt.indicator, 168.9e6)).toBe('US$169 million');
    expect(formatWithUnit(EN, debt.indicator, 36.19e12)).toBe('US$36.2 trillion');
    expect(getAxisUnit(EN, 'dollar-amount', 36.19e12)).toEqual({
      divisor: 1e12,
      name: 'US$ trillion',
    });
  });

  it('formats populations', () => {
    const format = (value: number) =>
      LANGUAGES.map((messages) => formatPopulation(messages, value));
    expect(format(212_812_405)).toEqual(['212.8 million', '212,8 milhões', '212,8 millones']);
    expect(format(1_330_000)).toEqual(['1.3 million', '1,3 milhão', '1,3 millones']);
    expect(format(1_960_000)).toEqual(['2.0 million', '2,0 milhões', '2,0 millones']);
    expect(format(1_450_935_791)).toEqual(['1.45 billion', '1,45 bilhão', '1451 millones']);
    expect(format(9_646)).toEqual(['9,646', '9.646', '9646']);
  });

  it('labels a quarter so that it never breaks over two lines', () => {
    const label = (period: string) => LANGUAGES.map((messages) => getPeriodLabel(messages, period));
    expect(label('2025')).toEqual(['2025', '2025', '2025']);
    expect(label('2026-Q3')).toEqual(['2026-\u2060Q3', '2026-\u2060T3', '2026-\u2060T3']);
  });

  it('names the source and the month of its edition', () => {
    const series = { ...makeSeries([2025], {}), edition: '2026-11' };
    expect(LANGUAGES.map((messages) => formatSource(messages, series))).toEqual([
      'ILO modelled estimates, Nov 2026',
      'estimativas modeladas da OIT, nov. de 2026',
      'estimaciones modeladas de la OIT, nov 2026',
    ]);
  });
});
