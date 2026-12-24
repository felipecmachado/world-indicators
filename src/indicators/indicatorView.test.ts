import { describe, expect, it } from 'vitest';
import { NO_DATA_FILL } from './colors';
import { makeIndicator, makeSeries, makeTrend } from './fixtures';
import { buildIndicatorView } from './indicatorView';

const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'];
const SERIES = makeSeries([2022, 2023, 2024, 2025], {
  AAA: [9, 8, 7, 6],
  BBB: [3, 3, 3, 3],
  CCC: [5, 5, 5, 6],
  DDD: [null, 1, 1, 1],
  WLD: [5, 5, 5, 4],
  XXX: [90, 90, 90, 90],
});

describe('buildIndicatorView', () => {
  it('counts the distribution of a level over map countries only', () => {
    const view = buildIndicatorView(makeIndicator(), SERIES, COUNTRIES);
    expect(view.period).toBe('2025');
    expect(view.bands.map((band) => band.countryCount)).toEqual([1, 1, 2, 0, 0, 0]);
    expect([view.withData, view.withoutData]).toEqual([4, 1]);
  });

  it('paints countries by band and the rest as no data', () => {
    const view = buildIndicatorView(makeIndicator(), SERIES, COUNTRIES);
    expect(view.getFill('AAA')).toEqual({ color: '#c79f5e', pattern: 'solid' });
    expect(view.getBandIndex('AAA')).toBe(2);
    expect(view.getFill('EEE')).toBe(NO_DATA_FILL);
    expect(view.getFill('XXX')).toBe(NO_DATA_FILL);
    expect(view.getBandIndex('EEE')).toBeNull();
  });

  it('marks a trend as an estimate when either year is one', () => {
    const estimates = { AAA: '1000', BBB: '0001', CCC: '0110' };
    const series = makeSeries([2022, 2023, 2024, 2025], SERIES.values, estimates);
    const trend = buildIndicatorView(makeTrend(), series, COUNTRIES);
    expect(COUNTRIES.map((iso3) => trend.getFill(iso3).pattern)).toEqual([
      'estimate',
      'estimate',
      'solid',
      'no-data',
      'no-data',
    ]);
    expect(trend.estimateCount).toBe(2);
    expect(trend.extremes?.lowest.countries).toEqual(['CCC']);
    expect(buildIndicatorView(makeIndicator(), series, COUNTRIES).estimateCount).toBe(1);
  });

  it('lists tied extremes together', () => {
    const { extremes } = buildIndicatorView(makeIndicator(), SERIES, COUNTRIES);
    expect(extremes).toEqual({
      lowest: { value: 1, text: '1.0%', countries: ['DDD'] },
      highest: { value: 6, text: '6.0%', countries: ['AAA', 'CCC'] },
    });
  });

  it('derives a trend, its period and the world marker', () => {
    const view = buildIndicatorView(makeTrend(), SERIES, COUNTRIES);
    expect(view.period).toBe('2022 → 2025');
    expect([...view.measurements].map(([iso3, { value }]) => [iso3, value])).toEqual([
      ['AAA', -3],
      ['BBB', 0],
      ['CCC', 1],
    ]);
    expect(view.world).toEqual({ value: -1, text: '−1.0', bandIndex: 2, position: 2 / 7 });
  });

  it('has no world marker without a world value', () => {
    const series = makeSeries([2025], { AAA: [1], BBB: [1], CCC: [1] });
    expect(buildIndicatorView(makeIndicator(), series, COUNTRIES).world).toBeNull();
  });
});
