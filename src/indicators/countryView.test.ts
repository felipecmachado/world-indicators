import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { QUARTERLY_UNEMPLOYMENT_SERIES_CODE, UNEMPLOYMENT_SERIES_CODE } from './catalogue';
import { buildCountryView, getComparisonPeriod, getRank } from './countryView';
import { makeLevel, makeSeries, makeTrend, NO_SOURCE } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import type { Measurement } from './measurements';
import type { NeighbourIndex, SeriesByCode } from './types';

const EN = getMessages('en');
const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD'];
const SERIES = makeSeries([2022, 2023, 2024, 2025], {
  AAA: [9.2, 8, 7, 6],
  BBB: [3, 3, 3, 4],
  CCC: [5, 5, 5, 3],
  DDD: [7, 7, 7, null],
  WLD: [5, 5, 5, 5],
});
const NEIGHBOURS: NeighbourIndex = new Map([['AAA', ['DDD', 'BBB', 'CCC']]]);

function makeMeasurement(value: number, estimatedPeriods: string[] = []): Measurement {
  return { value, period: '2025', basePeriod: null, estimatedPeriods, breakPeriods: [], flooredPeriods: [], isEuroArea: false, output: null };
}

describe('getRank', () => {
  it('ranks from both ends, sharing the rank between ties', () => {
    const values = [1, 2, 2, 5].map((value) => makeMeasurement(value));
    expect(getRank(values, 2)).toEqual({ fromLowest: 2, fromHighest: 2, tiedWith: 1, total: 4 });
    expect(getRank(values, 5)).toEqual({ fromLowest: 4, fromHighest: 1, tiedWith: 0, total: 4 });
  });

  it('leaves estimates out', () => {
    const values = [makeMeasurement(1, ['2025']), makeMeasurement(2), makeMeasurement(5)];
    expect(getRank(values, 2)).toEqual({ fromLowest: 1, fromHighest: 2, tiedWith: 0, total: 2 });
  });
});

describe('buildCountryView', () => {
  const trend = buildIndicatorView(makeTrend(), SERIES, COUNTRIES);
  const level = buildIndicatorView(makeLevel(), SERIES, COUNTRIES);

  it('describes a trend with both ends', () => {
    const view = buildCountryView(EN, trend, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(view.headline).toEqual({ value: -3.2, text: '−3.2', caption: 'points since 2022' });
    expect(view.change?.from).toEqual({
      period: '2022',
      value: 9.2,
      text: '9.2%',
      isEstimate: false,
    });
    expect(view.change?.to).toEqual({
      period: '2025',
      value: 6,
      text: '6.0%',
      isEstimate: false,
    });
    expect(view.rank).toEqual({ fromLowest: 1, fromHighest: 3, tiedWith: 0, total: 3 });
    expect(view.judged).toEqual({ span: { from: '2022', to: '2025' }, verdict: 'improving' });
  });

  it('keeps the window of the map for a country without a change, with no verdict', () => {
    expect(buildCountryView(EN, trend, 'DDD', NEIGHBOURS, NO_SOURCE).judged).toEqual({
      span: { from: '2022', to: '2025' },
      verdict: null,
    });
  });

  it('names both years of a change that does not end today', () => {
    const past = buildIndicatorView(makeTrend({}, 1), SERIES, COUNTRIES, '2024');
    const view = buildCountryView(EN, past, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(view.headline).toEqual({ value: -1, text: '−1.0', caption: 'points from 2023 to 2024' });
    expect(getComparisonPeriod(EN, past)).toBe('points from 2023 to 2024');
    expect(getComparisonPeriod(EN, trend)).toBe('points since 2022');
  });

  it('describes a level', () => {
    const view = buildCountryView(EN, level, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(view.headline).toEqual({ value: 6, text: '6.0%', caption: 'in 2025' });
    expect(view.change).toBeNull();
    expect(view.judged).toBeNull();
  });

  it('says the unit next to the value when the value does not carry it', () => {
    const births = makeLevel({ id: 'fertility', valueStyle: 'births' });
    const view = buildCountryView(EN, buildIndicatorView(births, SERIES, COUNTRIES), 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(view.headline).toEqual({ value: 6, text: '6.00', caption: 'births per woman in 2025' });
    expect(view.neighbours.map(({ text }) => text)).toEqual(['3.00', '4.00', null]);
  });

  it('leaves out the world of a series that has none', () => {
    const { WLD: _, ...values } = SERIES.values;
    const view = buildIndicatorView(makeLevel(), makeSeries(SERIES.periods, values), COUNTRIES);
    const { annual } = buildCountryView(EN, view, 'AAA', NEIGHBOURS, NO_SOURCE).histories;
    expect(annual?.country).toHaveLength(4);
    expect(annual?.world).toEqual([]);
  });

  it('sorts neighbours by value with missing ones last', () => {
    const { neighbours } = buildCountryView(EN, trend, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(neighbours).toEqual([
      { iso3: 'CCC', value: -2, text: '−2.0', isEstimate: false },
      { iso3: 'BBB', value: 1, text: '+1.0', isEstimate: false },
      { iso3: 'DDD', value: null, text: null, isEstimate: false },
    ]);
  });

  it('keeps the history of a country without a current value', () => {
    const view = buildCountryView(EN, trend, 'DDD', NEIGHBOURS, NO_SOURCE);
    expect([view.headline, view.change, view.rank]).toEqual([null, null, null]);
    expect(view.neighbours).toEqual([]);
    expect(view.histories.annual?.country[0]).toEqual({
      period: '2022',
      value: 7,
      isEstimate: false,
    });
    expect(view.histories.annual?.country.at(-1)?.value).toBeNull();
    expect(view.histories.annual?.world).toHaveLength(4);
  });

  it('lists the other levels and the population with their own year', () => {
    const allSeries: SeriesByCode = new Map([
      [UNEMPLOYMENT_SERIES_CODE, SERIES],
      ['SP.POP.TOTL', makeSeries([2024, 2025], { DDD: [212_800_000, null] })],
    ]);
    const { facts } = buildCountryView(EN, trend, 'DDD', NEIGHBOURS, { allSeries, spans: new Map() });
    expect(facts.map((fact) => fact.id)).toEqual([
      'unemployment',
      'gdp-per-capita',
      'inflation',
      'life-expectancy',
      'poverty',
      'inequality',
      'homicide-rate',
      'fertility',
      'median-age',
      'population',
    ]);
    expect(facts[0].latest).toEqual({
      period: '2024',
      value: 7,
      text: '7.0%',
      isEstimate: false,
    });
    expect(facts[1].latest).toBeNull();
    expect(facts.at(-1)?.latest?.text).toBe('212.8 million');
  });

  it('lists the same levels when the indicator on the map is not one of them', () => {
    const emissions = makeLevel({ id: 'co2-per-person', seriesCode: 'EN.GHG.CO2.PC.CE.AR5' });
    const view = buildIndicatorView(emissions, SERIES, COUNTRIES);
    const { facts } = buildCountryView(EN, view, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(facts.map(({ id }) => id)).toEqual([
      'unemployment',
      'gdp-per-capita',
      'inflation',
      'life-expectancy',
      'poverty',
      'inequality',
      'homicide-rate',
      'fertility',
      'median-age',
      'population',
    ]);
  });

  it('leaves the population out of the list when the map shows it', () => {
    const people = makeLevel({ id: 'population', seriesCode: 'SP.POP.TOTL', valueStyle: 'people' });
    const view = buildIndicatorView(people, SERIES, COUNTRIES);
    const { facts } = buildCountryView(EN, view, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(facts.map(({ id }) => id)).not.toContain('population');
  });

  it('lists the other levels as they were in the chosen year', () => {
    const allSeries: SeriesByCode = new Map([
      [UNEMPLOYMENT_SERIES_CODE, SERIES],
      ['SP.POP.TOTL', makeSeries([2023, 2024, 2025], { AAA: [3_000_000, null, 5_000_000] })],
    ]);
    const past = buildIndicatorView(makeLevel(), SERIES, COUNTRIES, '2024');
    const { facts } = buildCountryView(EN, past, 'AAA', NEIGHBOURS, { allSeries, spans: new Map() });
    const dates = [facts[0], facts.at(-1)].map((fact) => [fact?.latest?.period, fact?.latest?.text]);
    expect(dates).toEqual([
      ['2024', '7.0%'],
      ['2023', '3.0 million'],
    ]);
  });

  it('has no rank for an estimate and marks it for its neighbours', () => {
    const series = makeSeries([2022, 2023, 2024, 2025], SERIES.values, { estimates: { CCC: '0001' } });
    const estimated = buildIndicatorView(makeLevel(), series, COUNTRIES);
    const view = buildCountryView(EN, estimated, 'CCC', NEIGHBOURS, NO_SOURCE);
    expect(view.rank).toBeNull();
    expect(view.headline?.caption).toBe('in 2025, ILO estimate');
    const { neighbours } = buildCountryView(EN, estimated, 'AAA', NEIGHBOURS, NO_SOURCE);
    expect(neighbours.map(({ iso3, isEstimate }) => [iso3, isEstimate])).toEqual([
      ['CCC', true],
      ['BBB', false],
      ['DDD', false],
    ]);
  });

  it('pairs each quarter from 2016 on with the same quarter a year earlier', () => {
    const quarters = makeSeries(['2015-Q1', '2015-Q2', '2015-Q3', '2015-Q4', '2016-Q1', '2016-Q2'], {
      AAA: [9, 8, 7, 6, 5, null],
    });
    const allSeries: SeriesByCode = new Map([
      [QUARTERLY_UNEMPLOYMENT_SERIES_CODE, quarters],
      [UNEMPLOYMENT_SERIES_CODE, SERIES],
    ]);
    const indicator = makeTrend({ seriesCode: UNEMPLOYMENT_SERIES_CODE });
    const view = buildIndicatorView(indicator, SERIES, COUNTRIES);
    const { quarterly } = buildCountryView(EN, view, 'AAA', NEIGHBOURS, { allSeries, spans: new Map() }).histories;
    expect(quarterly?.country.map(({ period, value }) => [period, value])).toEqual([['2016-Q1', 5]]);
    expect(quarterly?.yearEarlier.map(({ value }) => value)).toEqual([9]);
    expect(buildCountryView(EN, view, 'BBB', NEIGHBOURS, { allSeries, spans: new Map() }).histories.quarterly).toBeNull();
  });
});
