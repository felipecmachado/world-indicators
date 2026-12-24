import { describe, expect, it } from 'vitest';
import { closePanel, openComparison, openLedger, toggleCompared } from './panelChoice';
import { OPENING_VIEW, type ViewChoice } from './viewChoice';

const BRAZIL: ViewChoice = { ...OPENING_VIEW, iso3: 'BRA' };

describe('openComparison', () => {
  it('closes the sheet and puts its country first', () => {
    expect(openComparison(BRAZIL)).toMatchObject({ panel: 'compare', iso3: null, compared: ['BRA'] });
    expect(openComparison(BRAZIL, 'ARG').compared).toEqual(['BRA', 'ARG']);
    expect(openComparison(BRAZIL, 'BRA').compared).toEqual(['BRA']);
    expect(openComparison(OPENING_VIEW, 'ARG').compared).toEqual(['ARG']);
  });

  it('brings the last comparison back when no country is open', () => {
    const closed = closePanel(openComparison(BRAZIL, 'ARG'));
    expect(closed.panel).toBeNull();
    expect(openComparison(closed).compared).toEqual(['BRA', 'ARG']);
    expect(openComparison({ ...closed, iso3: 'MEX' }).compared).toEqual(['MEX']);
  });

  it('takes the place of the ledger', () => {
    expect(openComparison(openLedger(BRAZIL)).panel).toBe('compare');
    expect(openLedger(openComparison(BRAZIL))).toMatchObject({ panel: 'ledger', iso3: null });
  });
});

describe('toggleCompared', () => {
  it('adds a country, then removes it', () => {
    const added = toggleCompared(openComparison(BRAZIL), 'ARG');
    expect(added?.compared).toEqual(['BRA', 'ARG']);
    expect(added && toggleCompared(added, 'BRA')?.compared).toEqual([null, 'ARG']);
  });

  it('refuses a fifth country', () => {
    const full: ViewChoice = { ...openComparison(OPENING_VIEW), compared: ['BRA', 'ARG', 'MEX', 'CHL'] };
    expect(toggleCompared(full, 'PER')).toBeNull();
    expect(toggleCompared(full, 'CHL')?.compared).toEqual(['BRA', 'ARG', 'MEX', null]);
  });
});
