import { describe, expect, it } from 'vitest';
import { findIndicator, type Indicator } from '../indicators';
import { clearReportPlace, openCell, type ReportChoice } from './reportChoice';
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

  it('opens on the map, without the picked countries of another group', () => {
    const choice = openCell(parseViewLink('gdp-vs-bra-arg'), { indicator: poverty, place: 'g7' }, 10);
    expect(choice).toMatchObject({ view: 'map', compared: [], isPlaceOpen: true });
  });
});
