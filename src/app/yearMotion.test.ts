import { describe, expect, it } from 'vitest';
import {
  createGlideRoute,
  createPlayRoute,
  getNearestYear,
  getPosition,
  GLIDE_MS,
  locateWeek,
  WEEKS_PER_YEAR,
  YEAR_MS,
} from './yearMotion';

describe('locateWeek', () => {
  it('stops at whole weeks between two years', () => {
    expect(locateWeek(2010)).toEqual({ from: 2010, to: 2011, share: 0 });
    expect(locateWeek(2010.501)).toEqual({ from: 2010, to: 2011, share: 0.5 });
  });
});

describe('getNearestYear', () => {
  it('names the closer of the two years', () => {
    expect(getNearestYear(locateWeek(2010.4))).toBe(2010);
    expect(getNearestYear(locateWeek(2010.6))).toBe(2011);
  });
});

describe('createPlayRoute', () => {
  it('goes through every week of a year', () => {
    const route = createPlayRoute(2010, 2012, false);
    const weeks = Array.from({ length: WEEKS_PER_YEAR }, (_, week) =>
      getPosition(route(((week + 0.01) * YEAR_MS) / WEEKS_PER_YEAR).leg),
    );
    expect(new Set(weeks).size).toBe(WEEKS_PER_YEAR);
    expect(weeks).toEqual(weeks.toSorted((a, b) => a - b));
  });

  it('ends at the last year', () => {
    const { leg, hasArrived } = createPlayRoute(2010, 2012, false)(YEAR_MS * 3);
    expect(hasArrived).toBe(true);
    expect(getNearestYear(leg)).toBe(2012);
  });

  it('jumps from year to year when motion is reduced', () => {
    const route = createPlayRoute(2010, 2012, true);
    expect(getPosition(route(YEAR_MS * 0.9).leg)).toBe(2010);
    expect(getPosition(route(YEAR_MS * 1.1).leg)).toBe(2011);
  });
});

describe('createGlideRoute', () => {
  it('settles on the year asked for, from either side', () => {
    const start = locateWeek(2010.25);
    expect(getPosition(createGlideRoute(start, 2010)(GLIDE_MS).leg)).toBe(2010);
    expect(getPosition(createGlideRoute(start, 2011)(GLIDE_MS).leg)).toBe(2011);
    expect(createGlideRoute(start, 2010)(GLIDE_MS / 2).hasArrived).toBe(false);
  });
});
