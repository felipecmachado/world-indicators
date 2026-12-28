import { describe, expect, it } from 'vitest';
import { LANGUAGE_OPTIONS } from '../i18n/languages';
import { getMessages } from '../i18n/messages';
import { QUARTERLY_UNEMPLOYMENT_SERIES_CODE, UNEMPLOYMENT_SERIES_CODE } from './catalogue';
import { buildCountryView } from './countryView';
import { makeIndicator, makeLevel, makeSeries, makeTrend, NO_SOURCE, TREND_SCALE } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import type { IndicatorLens, Series } from './types';
import { describeCountry, describeMissing, describeUnit, getSeriesTitle } from './wording';

const EN = getMessages('en');
const COUNTRIES = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'];
const SERIES = makeSeries([2022, 2023, 2024, 2025], {
  AAA: [9.2, 8, 7, 6],
  BBB: [3, 3, 3, 3.02],
  CCC: [5, 5, 5, 3],
  DDD: [7, 7, 7, 8],
  EEE: [7, 7, 7, null],
});
const GROWTH = makeSeries([2025], { AAA: [2.4], BBB: [-1.2], CCC: [0.01], DDD: [2.4] });

function describeIn(lens: IndicatorLens, series: Series, iso3: string): string | null {
  const view = buildIndicatorView(lens, series, COUNTRIES);
  return describeCountry(EN, view, buildCountryView(EN, view, iso3, new Map(), NO_SOURCE), 'Anyland');
}

function unjoin(text: string | null): string | undefined {
  return text?.replaceAll('\u2060', '');
}

describe('describeCountry', () => {
  it.each([
    ['AAA', 'Unemployment fell from 9.2% to 6.0%, the largest fall among 4 countries.'],
    ['CCC', 'Unemployment fell from 5.0% to 3.0%, the 2nd largest fall among 4 countries.'],
    ['DDD', 'Unemployment rose from 7.0% to 8.0%, the largest rise among 4 countries.'],
    ['BBB', 'Unemployment held steady at 3.0% between 2022 and 2025.'],
    ['EEE', null],
  ])('describes the change of %s', (iso3, sentence) => {
    expect(describeIn(makeTrend(), SERIES, iso3)).toBe(sentence);
  });

  it.each([
    ['DDD', 'Unemployment was 8.0% in 2025, the highest among 4 countries.'],
    ['CCC', 'Unemployment was 3.0% in 2025, the lowest among 4 countries.'],
    ['AAA', 'Unemployment was 6.0% in 2025, the 2nd highest among 4 countries.'],
  ])('ranks the level of %s from the nearest end', (iso3, sentence) => {
    expect(describeIn(makeLevel(), SERIES, iso3)).toBe(sentence);
  });

  it.each([
    ['AAA', 'GDP per capita grew 2.4% in 2025, the joint fastest growth among 4 countries.'],
    ['BBB', 'GDP per capita shrank 1.2% in 2025, the sharpest contraction among 4 countries.'],
    ['CCC', 'GDP per capita barely changed in 2025.'],
  ])('describes a signed yearly rate of %s', (iso3, sentence) => {
    const growth = makeLevel({ id: 'gdp-per-capita-growth', scale: TREND_SCALE });
    expect(describeIn(growth, GROWTH, iso3)).toBe(sentence);
  });

  it('compares a change in the lower half with the countries ahead of it', () => {
    const series = makeSeries([2022, 2025], { AAA: [1, 4], BBB: [1, 3], CCC: [1, 2] });
    expect(describeIn(makeTrend(), series, 'CCC')).toBe(
      'Unemployment rose from 1.0% to 2.0%, a smaller rise than in 2 of 3 countries.',
    );
  });

  it('names no maker and no survey for a figure that the source itself marks', () => {
    for (const { language } of LANGUAGE_OPTIONS) {
      const messages = getMessages(language);
      const phrase = {
        indicatorId: 'health-coverage',
        value: '80%',
        period: '2024',
        estimatedPeriods: ['2024'],
      } as const;
      const marked = messages.describeEstimatedLevel({ ...phrase, isMarked: true });
      const modelled = messages.describeEstimatedLevel({ ...phrase, isMarked: false });
      expect(marked).not.toMatch(/ILO|OIT/);
      expect(modelled).toMatch(/ILO|OIT/);
      expect(messages.estimatedCaption('2024', true)).not.toMatch(/ILO|OIT/);
      expect(messages.unrankedEstimates(true)).not.toMatch(/ILO|OIT/);
    }
  });

  it('says which years of a change the source marks', () => {
    const series = makeSeries(
      [2022, 2025],
      { AAA: [5, 4], BBB: [3, 3], CCC: [6, 7] },
      { estimates: { AAA: '01', BBB: '11' } },
    );
    const lens = makeTrend({ estimates: 'marked' });
    expect(describeIn(lens, series, 'AAA')).toBe(
      'Unemployment fell from 5.0% to 4.0%. The source marks the figure for 2025 as an estimate or provisional.',
    );
    expect(describeIn(lens, series, 'BBB')).toBe(
      'Unemployment held steady at 3.0% between 2022 and 2025. The source marks both figures as estimates or provisional.',
    );
  });

  it('describes an estimate without a rank and ranks the rest among survey figures', () => {
    const series = makeSeries(
      [2022, 2025],
      { AAA: [5, 4.7], BBB: [5, 4], CCC: [5, 3], DDD: [3, 3], EEE: [6, 7] },
      { estimates: { AAA: '11', DDD: '01' } },
    );
    expect(describeIn(makeTrend(), series, 'AAA')).toBe(
      'Unemployment is estimated to have fallen from 5.0% to 4.7%. ILO estimate: there is no national survey figure for these years.',
    );
    expect(describeIn(makeTrend(), series, 'DDD')).toBe(
      'Unemployment is estimated to have held steady at 3.0% between 2022 and 2025. ILO estimate: there is no national survey figure for 2025.',
    );
    expect(describeIn(makeLevel(), series, 'AAA')).toBe(
      'Unemployment is estimated at 4.7% in 2025. ILO estimate: there is no national survey figure for 2025.',
    );
    expect(describeIn(makeTrend(), series, 'BBB')).toBe(
      'Unemployment fell from 5.0% to 4.0%, a smaller fall than in 1 of 3 countries with survey figures.',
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
    const describeQuarterly = (lens: IndicatorLens, iso3: string) => {
      const view = buildIndicatorView(lens, quarters, codes);
      return unjoin(describeCountry(EN, view, buildCountryView(EN, view, iso3, new Map(), NO_SOURCE), 'Anyland'));
    };
    const level = makeLevel({ timing: { type: 'quarterly' } });
    const change = makeTrend({ timing: { type: 'quarterly' } }, 1);
    expect(describeQuarterly(level, 'AAA')).toBe(
      'Unemployment was 5.6% in 2026-Q3, the 2nd highest among 6 countries.',
    );
    expect(describeQuarterly(change, 'AAA')).toBe(
      'Unemployment fell from 6.4% in 2025-Q3 to 5.6% in 2026-Q3, the largest fall among 6 countries.',
    );
    expect(describeQuarterly(change, 'BBB')).toBe(
      'Unemployment rose from 5.0% in 2025-Q2 to 6.0% in 2026-Q2, the joint largest rise among 6 countries.',
    );
  });

  it('names both years of a change that ends in the past', () => {
    const view = buildIndicatorView(makeTrend({}, 1), SERIES, COUNTRIES, '2023');
    expect(describeCountry(EN, view, buildCountryView(EN, view, 'AAA', new Map(), NO_SOURCE), 'Anyland')).toBe(
      'Unemployment fell from 9.2% in 2022 to 8.0% in 2023, the largest fall among 5 countries.',
    );
  });

  it('names the unit once in a range of years', () => {
    const sentence = describeIn(makeTrend({ valueStyle: 'years' }), SERIES, 'DDD');
    expect(sentence).toContain('rose from 7.0 to 8.0 years,');
  });
});

describe('describeUnit', () => {
  it('puts the period where the measure needs it', () => {
    expect(describeUnit(EN, makeLevel({ id: 'gdp-per-capita' }), { from: null, to: '2025' })).toBe('Current US$, 2025');
    expect(describeUnit(EN, makeLevel({ id: 'gdp-per-capita' }), { from: null, to: '2025' }, false, true)).toBe('Current US$, latest, 2025');
    const change = makeTrend({ valueStyle: 'years' }, 5);
    expect(describeUnit(EN, change, { from: '2019', to: '2024' })).toBe('Change since 2019, years');
    expect(describeUnit(EN, change, { from: '2019', to: '2024' }, true)).toBe(
      'Change from 2019 to 2024, years',
    );
    const electricity = makeLevel({ id: 'electricity-per-person' });
    expect(describeUnit(EN, electricity, { from: null, to: '2025' })).toBe(
      'kWh per person a year, 2025',
    );
    const quarterly = makeLevel({ timing: { type: 'quarterly' } });
    expect(unjoin(describeUnit(EN, quarterly, { from: '2025-Q4', to: '2026-Q3' }))).toBe(
      'Latest quarter, 2025-Q4 to 2026-Q3, % of labour force',
    );
    const sparse = makeLevel({ id: 'poverty', timing: { type: 'sparse', spanYears: 6 } });
    expect(describeUnit(EN, sparse, { from: '2019', to: '2024' })).toBe(
      'Latest figure, 2019–2024, % of people below $3.00 a day (2021 PPP)',
    );
    const sparseChange = makeTrend({ timing: { type: 'sparse', spanYears: 6 } });
    expect(describeUnit(EN, sparseChange, { from: '2019', to: '2024' })).toBe(
      'Change over about 3 years, points. Latest figure, 2019–2024',
    );
    const quarterlyChange = makeTrend({ timing: { type: 'quarterly' } }, 1);
    expect(unjoin(describeUnit(EN, quarterlyChange, { from: '2025-Q4', to: '2026-Q3' }))).toBe(
      'Latest quarter, 2025-Q4 to 2026-Q3, points on a year earlier',
    );
  });
});

describe('getSeriesTitle', () => {
  it('names both unemployment series after the yearly one', () => {
    expect(getSeriesTitle(EN, makeIndicator({ seriesCode: UNEMPLOYMENT_SERIES_CODE }))).toBe(
      'Unemployment',
    );
    expect(
      getSeriesTitle(EN, makeIndicator({ seriesCode: QUARTERLY_UNEMPLOYMENT_SERIES_CODE })),
    ).toBe('Unemployment');
    expect(getSeriesTitle(EN, makeIndicator({ id: 'inflation', seriesCode: 'X' }))).toBe('Inflation');
  });
});

describe('describeMissing', () => {
  it.each([
    [makeLevel(), null, 'No data for this indicator'],
    [makeLevel(), '2023', 'No data for this period'],
    [makeTrend(), null, 'Not enough data to show the change'],
  ])('says what is missing', (lens, chosenYear, text) => {
    expect(describeMissing(EN, buildIndicatorView(lens, SERIES, COUNTRIES, chosenYear))).toBe(text);
  });
});
