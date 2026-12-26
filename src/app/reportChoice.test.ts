import { describe, expect, it } from 'vitest';
import { findIndicator, type Indicator } from '../indicators';
import { openCell } from './reportChoice';
import { parseViewLink } from './viewLink';

const poverty = findIndicator('poverty') as Indicator;

describe('openCell', () => {
  it('opens the change of the indicator with the sheet of the place', () => {
    expect(openCell(parseViewLink('unemployment-2010-bra'), { indicator: poverty, place: 'asia' }, 3)).toMatchObject({
      indicator: poverty,
      mode: 'change',
      windowYears: 3,
      year: null,
      place: 'asia',
      isPlaceOpen: true,
      iso3: null,
    });
  });

  it('leaves a comparison, which covers the sheet', () => {
    const choice = openCell(parseViewLink('gdp-vs-bra-arg'), { indicator: poverty, place: 'world' }, 10);
    expect(choice).toMatchObject({ panel: null, isPlaceOpen: true });
  });
});
