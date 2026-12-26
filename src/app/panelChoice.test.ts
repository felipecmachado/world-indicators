import { describe, expect, it } from 'vitest';
import {
  backToPlace,
  choosePlace,
  clearPlace,
  closePanel,
  closeSheets,
  collapsePanel,
  expandPanel,
  leaveGroup,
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

describe('choosePlace', () => {
  it('opens the sheet of the place instead of the one of the country', () => {
    expect(choosePlace(BRAZIL, 'g20')).toMatchObject({ place: 'g20', isPlaceOpen: true, iso3: null });
  });

  it('keeps the ledger open and closes the comparison', () => {
    expect(choosePlace(openLedger(OPENING_VIEW), 'eu').panel).toBe('ledger');
    expect(choosePlace(expandPanel(openComparison(BRAZIL)), 'eu')).toMatchObject({
      panel: null,
      isFullPage: false,
    });
  });
});

describe('the place behind a sheet', () => {
  const group = choosePlace(OPENING_VIEW, 'africa');

  it('stays when the sheet closes, and its sheet comes back', () => {
    const closed = closeSheets(group);
    expect(closed).toMatchObject({ place: 'africa', isPlaceOpen: false, iso3: null });
    expect(backToPlace({ ...closed, iso3: 'KEN' })).toEqual(group);
  });

  it('gives way to the World when the group is left', () => {
    expect(leaveGroup(closeSheets(group))).toEqual(OPENING_VIEW);
  });

  it('goes with its sheet when the filter is cleared', () => {
    expect(clearPlace(group)).toEqual(OPENING_VIEW);
    expect(clearPlace(openLedger(group))).toEqual(openLedger(OPENING_VIEW));
  });

  it('leaves the sheet of a country open when the filter is cleared', () => {
    expect(clearPlace({ ...group, iso3: 'KEN' })).toEqual({ ...OPENING_VIEW, iso3: 'KEN' });
    expect(clearPlace({ ...closeSheets(group), iso3: 'KEN' })).toEqual({
      ...OPENING_VIEW,
      iso3: 'KEN',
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
