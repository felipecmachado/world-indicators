import { describe, expect, it } from 'vitest';
import { findIndicator, type Indicator } from '../indicators';
import {
  clearReportPlace,
  openAllCountries,
  openCell,
  openCountry,
  type ReportChoice,
} from './reportChoice';
import { parseReportLink, parseViewLink } from './viewLink';

const poverty = findIndicator('poverty') as Indicator;

describe('clearReportPlace', () => {
  it('goes back to the World and keeps the years and the indicators', () => {
    const report = parseReportLink('report-g20-3y-climate-and-energy') as ReportChoice;
    expect(clearReportPlace(report)).toEqual(parseReportLink('report-world-3y-climate-and-energy'));
  });
});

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

describe('openCountry', () => {
  it('opens the sheet of the country, with no group and no comparison over it', () => {
    const country = { indicator: poverty, iso3: 'BRA' };
    const opened = {
      indicator: poverty,
      mode: 'change',
      windowYears: 5,
      year: null,
      iso3: 'BRA',
      place: 'world',
      isPlaceOpen: false,
    };
    expect(openCountry(parseViewLink('gdp-2010-g7'), country, 5)).toMatchObject(opened);
    expect(openCountry(parseViewLink('gdp-vs-bra-arg'), country, 5)).toMatchObject({
      ...opened,
      panel: null,
    });
  });
});

describe('openAllCountries', () => {
  it('opens the ledger of every country on the change', () => {
    expect(openAllCountries(parseViewLink('gdp-g7-bra'), poverty, 10)).toMatchObject({
      indicator: poverty,
      mode: 'change',
      windowYears: 10,
      iso3: null,
      panel: 'ledger',
      place: 'world',
      isPlaceOpen: false,
    });
  });
});
