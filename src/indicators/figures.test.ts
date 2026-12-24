import { describe, expect, it } from 'vitest';
import { readFigure, type FigureSource } from './figures';
import { makeIndicator, makeSeries } from './fixtures';

const YEARS = [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021];
const SERIES = makeSeries(YEARS, {
  AAA: [1, null, 3, null, null, null, 7, null],
  BBB: [1, null, null, null, null, null, null, null],
});
const SOURCE: FigureSource = {
  allSeries: new Map([['TEST', SERIES]]),
  spans: new Map([['poverty', { from: '2015', to: '2021' }]]),
};
const YEARLY = makeIndicator();
const SPARSE = makeIndicator({ id: 'poverty', timing: { type: 'sparse', spanYears: 6 } });

function readYear(...[indicator, iso3, until]: [typeof YEARLY, string, string | null]) {
  return readFigure(indicator, iso3, SOURCE, until)?.period ?? null;
}

describe('readFigure', () => {
  it('takes the latest figure up to the chosen year', () => {
    expect(readYear(YEARLY, 'AAA', null)).toBe('2020');
    expect(readYear(YEARLY, 'AAA', '2019')).toBe('2016');
    expect(readYear(YEARLY, 'BBB', '2021')).toBe('2014');
  });

  it('keeps a sparse series inside the span that ends at the chosen year', () => {
    expect(readYear(SPARSE, 'AAA', '2019')).toBe('2016');
    expect(readYear(SPARSE, 'BBB', '2019')).toBe('2014');
    expect(readYear(SPARSE, 'BBB', '2021')).toBeNull();
    expect(readYear(SPARSE, 'BBB', null)).toBeNull();
  });

  it('has nothing for a series that is not loaded', () => {
    expect(readFigure(YEARLY, 'AAA', { ...SOURCE, allSeries: new Map() }, null)).toBeNull();
  });
});
