import { describe, expect, it } from 'vitest';
import { findIndicator, type Coverage } from '../indicators';
import { OPENING_VIEW, resolveView, type MapChoice } from './viewChoice';

const COVERAGE: Coverage = { years: { first: 2000, last: 2025 }, windows: [1, 3, 5, 10] };

function resolveYear(choice: Partial<MapChoice>) {
  return resolveView({ ...OPENING_VIEW, ...choice }, COVERAGE).chosenYear;
}

describe('resolveView', () => {
  it('opens on the change over three years to the latest year', () => {
    const { lens, chosenYear } = resolveView(OPENING_VIEW, COVERAGE);
    expect([lens.indicator.id, lens.windowYears]).toEqual(['unemployment', 3]);
    expect(chosenYear).toEqual({ years: { first: 2003, last: 2025 }, year: 2025, isLatest: true });
  });

  it('keeps the year inside the years the window allows', () => {
    expect(resolveYear({ year: 2001, windowYears: 10 })?.year).toBe(2010);
    expect(resolveYear({ year: 2001, mode: 'level' })?.year).toBe(2001);
    expect(resolveYear({ year: 2090 })).toMatchObject({ year: 2025, isLatest: true });
  });

  it('opens an index on its change, and keeps the choice for the next indicator', () => {
    const choice: MapChoice = {
      ...OPENING_VIEW,
      indicator: findIndicator('real-house-prices')!,
      mode: 'level',
      windowYears: 5,
    };
    expect(resolveView(choice, COVERAGE).lens.windowYears).toBe(5);
    const next = { ...choice, indicator: findIndicator('inflation')! };
    expect(resolveView(next, COVERAGE).lens.windowYears).toBeNull();
  });

  it('falls back to a window the series supports', () => {
    const indicator = findIndicator('unemployment-quarterly')!;
    const view = resolveView(
      { ...OPENING_VIEW, indicator, windowYears: 10 },
      { years: null, windows: [1] },
    );
    expect([view.lens.windowYears, view.chosenYear]).toEqual([1, null]);
  });
});
