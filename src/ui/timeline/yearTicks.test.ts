import { describe, expect, it } from 'vitest';
import { getSpanStart, listYearTicks } from './yearTicks';

function getLabels(first: number, last: number): number[] {
  return listYearTicks({ first, last })
    .filter(({ isLabelled }) => isLabelled)
    .map(({ year }) => year);
}

describe('listYearTicks', () => {
  it('has a tick for every year and labels the ends and the round years between them', () => {
    expect(listYearTicks({ first: 2000, last: 2025 })).toHaveLength(26);
    expect(getLabels(2000, 2025)).toEqual([2000, 2005, 2010, 2015, 2020, 2025]);
  });

  it('leaves out a round year too close to an end', () => {
    expect(getLabels(2003, 2024)).toEqual([2003, 2010, 2015, 2020, 2024]);
  });

  it('spreads the ticks from start to end', () => {
    expect(listYearTicks({ first: 2010, last: 2014 }).map(({ share }) => share)).toEqual([
      0, 0.25, 0.5, 0.75, 1,
    ]);
    expect(listYearTicks({ first: 2010, last: 2010 }).map(({ share }) => share)).toEqual([1]);
  });
});

describe('getSpanStart', () => {
  it('starts the dark part of the track at the first year of the change', () => {
    const years = { first: 2000, last: 2020 };
    expect(getSpanStart(years, 2020, 5)).toBe(0.75);
    expect(getSpanStart(years, 2020, null)).toBe(1);
    expect(getSpanStart(years, 2001, 3)).toBe(0);
  });
});
