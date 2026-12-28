import type { PlaceId } from '../../indicators/places';
import type { BarWords } from '../phrases';
import { PLACES_IN_TEXT_EN } from '../report/en';

function countYears(years: number): string {
  return `${years} ${years === 1 ? 'year' : 'years'}`;
}

export const BAR_EN: BarWords = {
  sentence: 'What the app shows',
  what: 'What',
  where: 'Where',
  when: 'When',
  inPlace: (place: PlaceId) => ({ preposition: 'in', name: PLACES_IN_TEXT_EN[place] }),
  latestFigure: (period) => `latest, ${period}`,
  latestFigures: (from, to) => `latest, ${from} to ${to}`,
  figureIn: (period) => `in ${period}`,
  figuresFrom: (from, to) => `from ${from} to ${to}`,
  changeSince: (from) => `change since ${from}`,
  pastChange: (from, to) => `in ${to}, change since ${from}`,
  changeOver: (years) => `change over about ${countYears(years)}`,
  pastChangeOver: (years, to) => `in ${to}, change over about ${countYears(years)}`,
  latestQuarter: (period) => `latest quarter, ${period}`,
  changeOnYear: 'change on a year earlier',
  statusOn: (year) => `on 31 December ${year}`,
  shortChange: (from) => `since ${from}`,
  shortPastChange: (from, to) => `${from} to ${to}`,
  shortChangeOver: (years) => `over about ${countYears(years)}`,
  shortChangeOnYear: 'on a year earlier',
  sinceHead: (period) => `Since ${period}`,
  whichYear: 'Which year',
  whichQuarter: 'Which quarter',
  latestQuarters: (from, to) => (from === to ? `Latest, ${to}` : `Latest, ${from} to ${to}`),
  quartersNote: 'Countries report at different times, so each one shows its latest quarter.',
  play: 'Play',
  whatToShow: 'What to show',
  figureOfYear: 'The figure of the year',
  latestFigureOnly: 'The latest figure',
  figureOfQuarter: 'The figure of the quarter',
  lawOnLastDay: 'The law on 31 December',
  changeSinceYear: 'The change since…',
  changeOverYears: 'The change over about…',
  changeOnYearEarlier: 'The change on a year earlier',
  notHere: 'not here',
  valueInPlace: (value, place) => `${value} in ${PLACES_IN_TEXT_EN[place]}`,
  countCountries: (count) => `${count} ${count === 1 ? 'country' : 'countries'}`,
  startYears: 'Change since which year',
  spans: 'Change over how many years',
  countYears,
  startYearsNote: 'Always 1, 3, 5 or 10 years before the year you chose.',
  ownYearsNote: 'Each country has its own two years, about that far apart.',
  shortSpansNote: 'The dashed ones cannot be pressed: in so short a time many countries hardly move.',
  latestOfEach: (from, to) => `Each country shows its latest figure, from ${from} to ${to}.`,
  yearlyPlacesNote:
    'The World and the groups have yearly figures only: too few countries report by quarter.',
  whyNoChange: 'Why no change?',
  noChangeReasons: {
    status:
      'A law has a status, not a figure that goes up or down. Play the years to see it spread.',
    surveys:
      'The figures come from different years and surveys, or hardly ever move. A change could be one that did not happen.',
    'same-map':
      'The average that is taken away does not move, so this would be the same map as the change in temperature.',
  },
  whyNoFigure: 'Why no figure?',
  indexReason:
    'It is an index, 100 in the same year in every country. It says how far prices moved, never where homes cost more.',
  frequency: 'Figures',
  show: 'Show',
  close: 'Close',
  closeYears: 'Close the years and show the latest',
};
