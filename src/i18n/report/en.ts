import type { PlaceId } from '../../indicators/places';
import type { ReportWords } from '../phrases';
import { countYearsEn } from '../places/en';

export const PLACES_IN_TEXT_EN: Record<PlaceId, string> = {
  world: 'the World',
  g7: 'the G7',
  g20: 'the G20',
  eu: 'the EU',
  brics: 'the BRICS',
  greatpowers: 'the great powers',
  middlepowers: 'the middle powers',
  emergingpowers: 'the emerging powers',
  americas: 'the Americas',
  africa: 'Africa',
  asia: 'Asia',
  europe: 'Europe',
  oceania: 'Oceania',
};

export const REPORT_EN: ReportWords = {
  title: 'World report',
  menuHint: 'One indicator, in the World, its groups and every country',
  allGroups: 'All groups',
  viewHints: {
    indicator: 'One indicator, everywhere',
    place: 'Every indicator for one place',
    groups: 'Every indicator, every group',
  },
  show: 'Show',
  theme: 'Theme',
  indicator: 'Indicator',
  map: 'Map',
  openPlace: (place) => `Every indicator for ${PLACES_IN_TEXT_EN[place]}`,
  openOnMap: (indicator) => `${indicator}: open on the map`,
  figureNow: (placeName) => `${placeName} now`,
  changeOver: (years) => `Change over ${countYearsEn(years)}`,
  countries: 'Countries better · about the same · worse, or rising · about the same · falling, or by status or level',
  loading: (ready, total) => `Loading ${ready} of ${total} indicators`,
  describeGaps: ({ missing, atZero, belowFloor, notOffered, notAveraged, years }) =>
    [
      missing > 0 && `${missing} not enough data`,
      atZero > 0 && `${atZero} at zero in both years`,
      belowFloor > 0 && `${belowFloor} below the level the source reports`,
      notOffered > 0 && `${notOffered} with no change to judge over ${countYearsEn(years)}`,
      notAveraged > 0 && `${notAveraged} not averaged`,
    ]
      .filter((count) => count !== false)
      .join(' · '),
  describeSquare: (indicator, verdict) => `${indicator}: ${verdict.toLowerCase()}`,
  shareByYear: (total) =>
    total === 1
      ? 'Share getting better, for the one indicator with a good direction, by year'
      : `Share getting better among the ${total} with a good direction, by year`,
  now: 'now',
  describeYear: ({ year, share, better, total, steady, worse }) =>
    `${year ?? 'Now'}: ${share}%, ${better} of ${total} getting better, ${steady} about the same, ${worse} worse`,
  tooFewToJudge: (year) => `${year}: too few indicators to judge`,
  describeShares: ({ from, first, last }) =>
    from === null
      ? `Share getting better: ${last}% now.`
      : `Share getting better: ${first}% in ${from}, ${last}% now.`,
  noGoodDirection: (count) =>
    count === 1
      ? 'The one indicator here has no good direction, so no year has a share getting better and there is no line to draw.'
      : `None of these ${count} has a good direction, so no year has a share getting better and there is no line to draw.`,
  noneJudged: (count) =>
    count === 1
      ? 'The one indicator here cannot be judged now, so there is no share getting better and no line to draw.'
      : `None of these ${count} can be judged now, so there is no share getting better and no line to draw.`,
  clickRow: 'Click a row to open the map on that indicator.',
  clickCell:
    'Click a cell to open the map on that indicator and place, and a place name to open its report.',
  computedWorld:
    '† The source gives no world figure, so the app computes it from the figures of the countries.',
  computedGroups: 'The app computes the figures of the groups from the figures of their countries.',
  quarterlyLeftOut:
    'Quarterly unemployment is left out: fewer countries report it, and it has only a one-year change.',
  better: 'Better',
  worse: 'Worse',
  moved: 'Moved, no good direction',
  notEnoughData: 'Not enough data',
  noChange: 'No change to judge',
  figuresNote: (years) => `Figures: change over ${countYearsEn(years)}, in the unit beside the name`,
  underNames: 'Under each name: indicators getting better, the slower ones included, and getting worse',
  notAveraged: 'not averaged',
  windowNotOffered: (years) => `no change over ${countYearsEn(years)}`,
  describeCell: ({ indicator, place, figure, period, change, basePeriod, verdict }) =>
    `${indicator}, ${place}: ${figure} in ${period}, ${change} since ${basePeriod}, ${verdict.toLowerCase()}`,
  place: 'Place',
  nowIn: (period) => (period === null ? 'Now' : `Now, ${period}`),
  changeSince: (period) => `Change since ${period}`,
  countriesJudged: 'Countries better · about the same · worse',
  countriesMoved: 'Countries rising · about the same · falling',
  countriesByLevel: 'Countries by level, low to high',
  describeSquares: ({ estimates, belowFloor, floor, noOutput, missing }) =>
    [
      'One square per country',
      estimates > 0 && (estimates === 1 ? '1 is an estimate' : `${estimates} are estimates`),
      belowFloor > 0 && `${belowFloor} below ${floor} in both years, pale`,
      noOutput > 0 && `${noOutput} more at zero in both years`,
      missing > 0 && `${missing} more without data`,
    ]
      .filter((part) => part !== false)
      .join(' · '),
  describeCountry: (country, change, verdict) => `${country}: ${change}, ${verdict.toLowerCase()}`,
  chooseLines: 'Groups in the chart',
  noLines: 'None',
  lineTitles: {
    regions: 'World and regions',
    blocs: 'World and blocs',
    powers: 'World and powers',
    none: 'World',
  },
  noDataForLines: (places) => `Not enough data: ${places}`,
  noStartForLines: (places) => `Nothing in 2000 to compare with: ${places}`,
  noAverageLine:
    'No line: without an average there is no figure for the world to follow. The squares and the table still count the countries.',
  noChangeLine:
    'No line: the countries that report and their surveys differ from year to year, so a line could show a change that did not happen.',
  movers: {
    better: 'Better by the most',
    worse: 'Worse by the most',
    rose: 'Rose the most',
    fell: 'Fell the most',
  },
  levelEnds: { highest: 'Highest', lowest: 'Lowest' },
  countTied: (count) => `${count} countries`,
  changeIn: (unit) => (unit === '' ? 'Change' : `Change, ${unit}`),
  allInLedger: 'All countries in the ranking',
};
