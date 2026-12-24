import { describe, expect, it } from 'vitest';
import { QUARTERLY_UNEMPLOYMENT_SERIES_CODE, UNEMPLOYMENT_SERIES_CODE } from './catalogue';
import { buildCountryView } from './countryView';
import { makeIndicator, makeSeries, makeTrend, TREND_SCALE } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import type { Indicator, Series } from './types';
import { describeCountry, describeUnit, getSeriesTitle } from './wording';

const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'];
const SERIES = makeSeries([2022, 2023, 2024, 2025], {
  AAA: [9.2, 8, 7, 6],
  BBB: [3, 3, 3, 3.02],
  CCC: [5, 5, 5, 3],
  DDD: [7, 7, 7, 8],
  EEE: [7, 7, 7, null],
});
const GROWTH = makeSeries([2025], { AAA: [2.4], BBB: [-1.2], CCC: [0.01], DDD: [2.4] });

function describeIn(indicator: Indicator, series: Series, iso3: string): string | null {
  const view = buildIndicatorView(indicator, series, COUNTRIES);
  return describeCountry(view, buildCountryView(view, iso3, new Map(), new Map()));
}

function unjoin(text: string | null): string | undefined {
  return text?.replaceAll('\u2060', '');
}

describe('describeCountry', () => {
  it.each([
    ['AAA', 'Test fell from 9.2% to 6.0%, the largest fall among 4 countries.'],
    ['CCC', 'Test fell from 5.0% to 3.0%, the 2nd largest fall among 4 countries.'],
    ['DDD', 'Test rose from 7.0% to 8.0%, the largest rise among 4 countries.'],
    ['BBB', 'Test held steady at 3.0% between 2022 and 2025.'],
    ['EEE', null],
  ])('describes the change of %s', (iso3, sentence) => {
    expect(describeIn(makeTrend(), SERIES, iso3)).toBe(sentence);
  });

  it.each([
    ['DDD', 'Test was 8.0% in 2025, the highest among 4 countries.'],
    ['CCC', 'Test was 3.0% in 2025, the lowest among 4 countries.'],
    ['AAA', 'Test was 6.0% in 2025, the 2nd highest among 4 countries.'],
  ])('ranks the level of %s from the nearest end', (iso3, sentence) => {
    expect(describeIn(makeIndicator(), SERIES, iso3)).toBe(sentence);
  });

  it.each([
    ['AAA', 'Test grew 2.4% in 2025, the joint fastest growth among 4 countries.'],
    ['BBB', 'Test shrank 1.2% in 2025, the sharpest contraction among 4 countries.'],
    ['CCC', 'Test barely changed in 2025.'],
  ])('describes a signed yearly rate of %s', (iso3, sentence) => {
    const growth = makeIndicator({
      kind: 'trend',
      scale: {
        ...TREND_SCALE,
        rise: { verb: 'grew', participle: 'grown', superlative: 'fastest growth', lesser: 'slower growth' },
        fall: {
          verb: 'shrank',
          participle: 'shrunk',
          superlative: 'sharpest contraction',
          lesser: 'a milder contraction',
        },
      },
    });
    expect(describeIn(growth, GROWTH, iso3)).toBe(sentence);
  });

  it('compares a change in the lower half with the countries ahead of it', () => {
    const series = makeSeries([2022, 2025], { AAA: [1, 4], BBB: [1, 3], CCC: [1, 2] });
    expect(describeIn(makeTrend(), series, 'CCC')).toBe(
      'Test rose from 1.0% to 2.0%, a smaller rise than in 2 of 3 countries.',
    );
  });

  it('describes an estimate without a rank and ranks the rest among survey figures', () => {
    const series = makeSeries(
      [2022, 2025],
      { AAA: [5, 4.7], BBB: [5, 4], CCC: [5, 3], DDD: [3, 3], EEE: [6, 7] },
      { AAA: '11', DDD: '01' },
    );
    expect(describeIn(makeTrend(), series, 'AAA')).toBe(
      'Test is estimated to have fallen from 5.0% to 4.7%. ILO estimate: there is no national survey figure for these years.',
    );
    expect(describeIn(makeTrend(), series, 'DDD')).toBe(
      'Test is estimated to have held steady at 3.0% between 2022 and 2025. ILO estimate: there is no national survey figure for 2025.',
    );
    expect(describeIn(makeIndicator(), series, 'AAA')).toBe(
      'Test is estimated at 4.7% in 2025. ILO estimate: there is no national survey figure for 2025.',
    );
    expect(describeIn(makeTrend(), series, 'BBB')).toBe(
      'Test fell from 5.0% to 4.0%, a smaller fall than in 1 of 3 countries with survey figures.',
    );
  });

  it('names the quarters of each country', () => {
    const quarters = makeSeries(['2025-Q2', '2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3'], {
      AAA: [6, 6.4, 6, 6, 6, 5.6],
      BBB: [5, 5, 5, 5, 6, null],
      CCC: [3, 3, 3, 3, 3, 3],
      DDD: [3, 3, 3, 3, 3, 4],
      EEE: [3, 3, 3, 3, 3, 3.2],
      FFF: [3, 3, 3, 3, 3, 3],
    });
    const codes = Object.keys(quarters.values);
    const describeQuarterly = (indicator: Indicator, iso3: string) => {
      const view = buildIndicatorView(indicator, quarters, codes);
      return unjoin(describeCountry(view, buildCountryView(view, iso3, new Map(), new Map())));
    };
    const level = makeIndicator({ measure: { type: 'latest-quarter' } });
    const change = makeTrend({ measure: { type: 'quarter-change' } });
    expect(describeQuarterly(level, 'AAA')).toBe(
      'Test was 5.6% in 2026-Q3, the 2nd highest among 6 countries.',
    );
    expect(describeQuarterly(change, 'AAA')).toBe(
      'Test fell from 6.4% in 2025-Q3 to 5.6% in 2026-Q3, the largest fall among 6 countries.',
    );
    expect(describeQuarterly(change, 'BBB')).toBe(
      'Test rose from 5.0% in 2025-Q2 to 6.0% in 2026-Q2, the joint largest rise among 6 countries.',
    );
  });

  it('names the unit once in a range of years', () => {
    const sentence = describeIn(makeTrend({ valueStyle: 'years' }), SERIES, 'DDD');
    expect(sentence).toContain('rose from 7.0 to 8.0 years,');
  });
});

describe('describeUnit', () => {
  it('puts the period where the measure needs it', () => {
    expect(describeUnit(makeIndicator({ unit: 'current US$' }), '2025')).toBe('Current US$, 2025');
    expect(describeUnit(makeTrend({ unit: 'years' }), '2019 → 2024')).toBe(
      'Change 2019 → 2024, years',
    );
    const quarterly = makeIndicator({ measure: { type: 'latest-quarter' }, unit: '% of labour force' });
    expect(describeUnit(quarterly, 'latest quarter, 2025-Q4 to 2026-Q3')).toBe(
      'Latest quarter, 2025-Q4 to 2026-Q3, % of labour force',
    );
  });
});

describe('getSeriesTitle', () => {
  it('names a trend after the level it is derived from', () => {
    expect(getSeriesTitle(makeTrend({ seriesCode: UNEMPLOYMENT_SERIES_CODE }))).toBe(
      'Unemployment rate',
    );
    expect(
      getSeriesTitle(makeTrend({ seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE })),
    ).toBe('Unemployment rate');
    expect(getSeriesTitle(makeTrend({ name: 'Other', seriesCode: 'X' }))).toBe('Other');
  });
});
