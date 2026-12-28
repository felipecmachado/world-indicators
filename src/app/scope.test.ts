import { describe, expect, it } from 'vitest';
import {
  addAllCompared,
  addCompared,
  choosePlace,
  clearCompared,
  closePage,
  closeSheets,
  hasCompared,
  leaveComparison,
  leaveGroup,
  openCountry,
  openCountrySummary,
  openOverTime,
  openPlace,
  openView,
  removeCompared,
  toggleCompared,
} from './scope';
import { OPENING_VIEW, type ViewChoice } from './viewChoice';

const BRAZIL: ViewChoice = { ...OPENING_VIEW, iso3: 'BRA' };
const NINE = ['BRA', 'ARG', 'MEX', 'PER', 'BOL', 'URY', 'PRY', 'COL', 'ECU'];

describe('openView', () => {
  it('changes only the view', () => {
    expect(openView(BRAZIL, 'ranking')).toEqual({ ...BRAZIL, view: 'ranking' });
  });
});

describe('addCompared', () => {
  it('starts with the open country, then the pressed one', () => {
    expect(addCompared(BRAZIL, 'ARG')?.compared).toEqual(['BRA', 'ARG']);
    expect(addCompared(BRAZIL, 'BRA')?.compared).toEqual(['BRA']);
    expect(addCompared(OPENING_VIEW, 'ARG')?.compared).toEqual(['ARG']);
  });

  it('leaves the open country out when others are already picked', () => {
    const picked: ViewChoice = { ...BRAZIL, compared: ['MEX'] };
    expect(addCompared(picked, 'ARG')?.compared).toEqual(['MEX', 'ARG']);
    expect(addCompared(picked, 'MEX')).toBe(picked);
  });

  it('takes the place of a group', () => {
    const group = choosePlace(OPENING_VIEW, 'g20');
    expect(addCompared(group, 'ARG')).toMatchObject({ place: 'world', isPlaceOpen: false });
  });

  it('refuses an eleventh country', () => {
    const full: ViewChoice = { ...OPENING_VIEW, compared: [...NINE, 'CHL'] };
    expect(addCompared(full, 'VEN')).toBeNull();
    expect(toggleCompared(full, 'VEN')).toBeNull();
    expect(toggleCompared(full, 'CHL')?.compared).toEqual([...NINE, null]);
  });
});

describe('addAllCompared', () => {
  it('adds the countries that are not picked yet, and the others keep their slots', () => {
    const picked: ViewChoice = { ...OPENING_VIEW, compared: ['BRA', null, 'CHL'] };
    expect(addAllCompared(picked, ['ARG', 'CHL', 'MEX']).compared).toEqual([
      'BRA',
      'ARG',
      'CHL',
      'MEX',
    ]);
  });
});

describe('openOverTime', () => {
  it('picks the countries in their slots, instead of the ones picked before', () => {
    const page = openCountrySummary(BRAZIL, 'BRA');
    expect(openOverTime({ ...page, iso3: 'CHL' }, ['BRA', null, 'ARG'])).toEqual({
      ...OPENING_VIEW,
      view: 'time',
      compared: ['BRA', null, 'ARG'],
    });
  });
});

describe('leaveComparison', () => {
  const comparison: ViewChoice = { ...OPENING_VIEW, view: 'time', year: 2010, compared: ['BRA', 'ARG'] };

  it('goes back to the country that was open, with the year of the comparison', () => {
    expect(leaveComparison(comparison, BRAZIL)).toEqual({ ...BRAZIL, year: 2010 });
  });

  it('goes back to the group or to the World', () => {
    const group = choosePlace(OPENING_VIEW, 'g20');
    expect(leaveComparison(comparison, group)).toEqual({ ...group, year: 2010 });
    expect(leaveComparison(comparison, OPENING_VIEW)).toEqual({ ...OPENING_VIEW, year: 2010 });
  });

  it('goes back to the view it started in, and to the map from the lines themselves', () => {
    expect(leaveComparison(comparison, openView(BRAZIL, 'ranking')).view).toBe('ranking');
    expect(leaveComparison(comparison, openView(BRAZIL, 'time')).view).toBe('map');
  });

  it('goes to the map of the World when a link opened the comparison', () => {
    expect(leaveComparison(comparison, null)).toEqual({ ...OPENING_VIEW, year: 2010 });
  });
});

describe('closePage', () => {
  it('changes only the view when no country is picked', () => {
    const group = openCountry(choosePlace(OPENING_VIEW, 'g20'), 'BRA');
    const ranking: ViewChoice = { ...group, view: 'ranking', year: 2010 };
    expect(closePage(ranking, OPENING_VIEW)).toEqual({ ...ranking, view: 'map' });
  });

  it('closes the comparison on the map, whatever the view it started in', () => {
    const comparison: ViewChoice = { ...OPENING_VIEW, view: 'time', year: 2010, compared: ['BRA', 'ARG'] };
    const page = openCountrySummary(BRAZIL, 'BRA');
    expect(closePage(comparison, openView(BRAZIL, 'ranking'))).toEqual({ ...BRAZIL, year: 2010 });
    expect(closePage(page, openView(BRAZIL, 'summary'))).toEqual(BRAZIL);
    expect(closePage(page, null)).toEqual(OPENING_VIEW);
  });
});

describe('openCountrySummary', () => {
  it('shows the summary of the open country and closes its panel', () => {
    expect(openCountrySummary(BRAZIL, 'BRA')).toEqual({
      ...OPENING_VIEW,
      view: 'summary',
      compared: ['BRA'],
    });
  });

  it('takes the place of a group and of the countries picked before', () => {
    const group = openCountry(choosePlace(OPENING_VIEW, 'g20'), 'BRA');
    const picked: ViewChoice = { ...BRAZIL, view: 'time', compared: [null, 'MEX', 'BRA'] };
    const summary = openCountrySummary(BRAZIL, 'BRA');
    expect(openCountrySummary(group, 'BRA')).toEqual(summary);
    expect(openCountrySummary(picked, 'BRA')).toEqual(summary);
  });
});

describe('toggleCompared', () => {
  it('adds a country, then removes it and keeps the colours of the others', () => {
    const added = toggleCompared(BRAZIL, 'ARG');
    expect(added?.compared).toEqual(['BRA', 'ARG']);
    expect(added && toggleCompared(added, 'BRA')?.compared).toEqual([null, 'ARG']);
  });

  it('goes back to the World with the last country', () => {
    const one: ViewChoice = { ...OPENING_VIEW, compared: [null, 'ARG'] };
    expect(removeCompared(one, 'ARG')).toEqual(OPENING_VIEW);
    expect(clearCompared(one)).toEqual(OPENING_VIEW);
    expect(hasCompared(one)).toBe(true);
    expect(hasCompared(OPENING_VIEW)).toBe(false);
  });
});

describe('choosePlace', () => {
  it('opens the panel of the place on the map, instead of the one of the country', () => {
    expect(choosePlace(BRAZIL, 'g20')).toMatchObject({ place: 'g20', isPlaceOpen: true, iso3: null });
  });

  it('opens it in another view only when the place was already chosen', () => {
    const ranking = choosePlace(openView(BRAZIL, 'ranking'), 'eu');
    expect(ranking).toMatchObject({ view: 'ranking', place: 'eu', isPlaceOpen: false });
    expect(choosePlace(ranking, 'eu').isPlaceOpen).toBe(true);
  });

  it('clears the picked countries', () => {
    const picked: ViewChoice = { ...OPENING_VIEW, view: 'time', compared: ['BRA'] };
    expect(choosePlace(picked, 'world')).toMatchObject({ compared: [], isPlaceOpen: false });
  });
});

describe('the panels', () => {
  const group = choosePlace(OPENING_VIEW, 'africa');

  it('leave the group in “where” when they close, and come back', () => {
    const closed = closeSheets(group);
    expect(closed).toMatchObject({ place: 'africa', isPlaceOpen: false, iso3: null });
    expect(openPlace(openCountry(closed, 'KEN'), 'africa')).toEqual(group);
  });

  it('give way to the World when the group is left', () => {
    expect(leaveGroup(closeSheets(group))).toEqual(OPENING_VIEW);
  });

  it('open in every view', () => {
    const summary = openView(OPENING_VIEW, 'summary');
    expect(openPlace(summary, 'g7')).toMatchObject({ place: 'g7', isPlaceOpen: true });
    expect(openCountry(summary, 'BRA')).toMatchObject({ view: 'summary', iso3: 'BRA' });
  });

  it('keep the picked countries when the World is opened beside them', () => {
    const picked: ViewChoice = { ...OPENING_VIEW, view: 'time', compared: ['BRA'] };
    expect(openPlace(picked, 'world')).toMatchObject({ compared: ['BRA'], isPlaceOpen: true });
  });
});
