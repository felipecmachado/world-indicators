import { describe, expect, it } from 'vitest';
import {
  closePanel,
  collapsePanel,
  expandPanel,
  openComparison,
  openLedger,
  toggleCompared,
} from './panelChoice';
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

describe('expandPanel', () => {
  it('fills the page with the open panel and gives the map back', () => {
    const page = expandPanel(openComparison(BRAZIL, 'ARG'));
    expect(page).toMatchObject({ panel: 'compare', isFullPage: true, compared: ['BRA', 'ARG'] });
    expect(collapsePanel(page)).toMatchObject({ panel: 'compare', isFullPage: false });
    expect(closePanel(page)).toMatchObject({ panel: null, isFullPage: false });
  });

  it('needs an open panel and stays when the other panel takes its place', () => {
    expect(expandPanel(BRAZIL).isFullPage).toBe(false);
    expect(openLedger(expandPanel(openComparison(BRAZIL)))).toMatchObject({
      panel: 'ledger',
      isFullPage: true,
    });
  });
});

describe('toggleCompared', () => {
  it('adds a country, then removes it', () => {
    const added = toggleCompared(openComparison(BRAZIL), 'ARG');
    expect(added?.compared).toEqual(['BRA', 'ARG']);
    expect(added && toggleCompared(added, 'BRA')?.compared).toEqual([null, 'ARG']);
  });

  it('refuses an eleventh country', () => {
    const nine = ['BRA', 'ARG', 'MEX', 'PER', 'BOL', 'URY', 'PRY', 'COL', 'ECU'];
    const full: ViewChoice = { ...openComparison(OPENING_VIEW), compared: [...nine, 'CHL'] };
    expect(toggleCompared(full, 'VEN')).toBeNull();
    expect(toggleCompared(full, 'CHL')?.compared).toEqual([...nine, null]);
  });
});
