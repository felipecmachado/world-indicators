import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n/messages';
import { buildComparison, type ComparisonRow } from './comparison';
import { makeIndicator, makeLevel, makeSeries } from './fixtures';
import { buildIndicatorView } from './indicatorView';
import type { Indicator, Series, SeriesByCode } from './types';

const EN = getMessages('en');
const COUNTRIES = ['AAA', 'BBB', 'CCC'];
const SERIES = makeSeries(
  [2021, 2022, 2023, 2024, 2025],
  { AAA: [8, 9.2, 8, 7, 6], BBB: [3, 3, 3, 3, 4], CCC: [null, null, null, null, null] },
  { estimates: { BBB: '00001' } },
);
const ALL_SERIES: SeriesByCode = new Map([
  ['NY.GDP.PCAP.CD', makeSeries([2023, 2024, 2025], { AAA: [100, 200, 300], BBB: [100, 200, null] })],
]);

function compare(
  indicator: Indicator,
  series: Series,
  chosenYear: string | null = null,
  codes = COUNTRIES,
): ComparisonRow[] {
  return buildComparison(EN, {
    view: buildIndicatorView(makeLevel(indicator), series, COUNTRIES, chosenYear),
    codes,
    changeWindow: 3,
    countryCodes: COUNTRIES,
    source: { allSeries: ALL_SERIES, spans: new Map() },
  });
}

function read(rows: ComparisonRow[], id: string) {
  const row = rows.find((other) => other.id === id);
  return [row?.label, ...(row?.cells.map(({ text }) => text) ?? [])];
}

describe('buildComparison', () => {
  it('shows the figure and its change, then the fixed indicators', () => {
    const rows = compare(makeIndicator(), SERIES);
    expect(rows.map(({ id }) => id)).toEqual([
      'level',
      'change',
      'gdp-per-capita',
      'inflation',
      'life-expectancy',
      'fertility',
      'median-age',
      'population',
    ]);
    expect(read(rows, 'level')).toEqual(['Unemployment, 2025', '6.0%', '4.0%', null]);
    expect(read(rows, 'change')).toEqual(['Change, 2022 → 2025, points', '−3.2', '+1.0', null]);
    expect(rows[0].cells.map(({ isEstimate }) => isEstimate)).toEqual([false, true, false]);
  });

  it('dates each figure on its own when the years differ', () => {
    const [, , wealth] = compare(makeIndicator(), SERIES);
    expect(wealth.label).toBe('GDP per capita');
    expect(wealth.cells.map(({ text, period }) => [text, period])).toEqual([
      ['US$300', '2025'],
      ['US$200', '2024'],
      [null, null],
    ]);
  });

  it('follows the chosen year', () => {
    const rows = compare(makeIndicator(), SERIES, '2024');
    expect(read(rows, 'level')).toEqual(['Unemployment, 2024', '7.0%', '3.0%', null]);
    expect(read(rows, 'gdp-per-capita')).toEqual(['GDP per capita, 2024', 'US$200', 'US$200', null]);
  });

  it('compares an index by its change only', () => {
    const rows = compare(makeIndicator({ isChangeOnly: true }), SERIES);
    expect(rows.map(({ id }) => id)).not.toContain('level');
    expect(rows[0].id).toBe('change');
  });

  it('does not repeat the indicator on the map', () => {
    const wealth = makeIndicator({ id: 'gdp-per-capita', seriesCode: 'NY.GDP.PCAP.CD', valueStyle: 'money' });
    expect(compare(wealth, SERIES).map(({ id }) => id)).not.toContain('gdp-per-capita');
    const people = makeIndicator({ id: 'population', seriesCode: 'SP.POP.TOTL', valueStyle: 'people' });
    const labels = compare(people, SERIES).map(({ label }) => label);
    expect(labels.filter((label) => label.startsWith('Population'))).toHaveLength(1);
  });
});
