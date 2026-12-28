import type { PlaceId } from '../../indicators/places';
import type { BarWords } from '../phrases';
import { PLACES_IN_TEXT_EN } from '../report/en';

function countYears(years: number): string {
  return `${years} ${years === 1 ? 'year' : 'years'}`;
}

const NAMES_SHOWN = 3;
const WITH_ARTICLE =
  /^(United |Isle )|Republic|Islands|Territory|Lands$|^(Bahamas|Comoros|Gambia|Maldives|Netherlands|Philippines|Vatican)$/;
const LIST = new Intl.ListFormat('en-GB');

export const BAR_EN: BarWords = {
  view: 'View',
  views: { map: 'Map', ranking: 'Ranking', time: 'Over time', summary: 'Summary' },
  menu: 'Language and link',
  inCountry: (name) => ({ preposition: WITH_ARTICLE.test(name) ? 'in the' : 'in', name }),
  inCountries: (names) => ({
    preposition: 'in',
    name: names.length > NAMES_SHOWN ? `${names[0]} and ${names.length - 1} more` : LIST.format(names),
    shortName: names.length === 1 ? names[0] : `${names.length} countries`,
  }),
  inPeers: (country, peerCount) => ({
    preposition: 'in',
    name: `${country} and ${peerCount} ${peerCount === 1 ? 'peer' : 'peers'}`,
    shortName: `${peerCount + 1} countries`,
  }),
  inColours: ({ countries, count, names }) => ({
    preposition: 'in',
    name: names.length === 1 ? `${countries}: ${names[0]}` : `${countries}, ${names.length} colours`,
    shortName: `${count} ${count === 1 ? 'country' : 'countries'}`,
  }),
  whereTabs: 'What to choose from',
  places: 'Places',
  colours: 'Colours',
  placesTitle: 'World, regions and groups',
  countriesTitle: 'Countries you pick',
  coloursTitle: 'Countries of a colour',
  coloursNote: 'The same as a press on the colour in the legend. You can press more than one.',
  firstLines: (shown, total) =>
    `The first ${shown} of ${total} countries, in the order of the ranking.`,
  noColourCountries: 'No country here has that colour.',
  standing: (name, order, hasPeers) =>
    `Where ${hasPeers ? `${name} and its peers stand` : `${name} stands`}, ${
      {
        'lowest-level': 'from the lowest figure to the highest',
        'highest-level': 'from the highest figure to the lowest',
        'largest-fall': 'from the largest fall to the largest rise',
        'largest-rise': 'from the largest rise to the largest fall',
      }[order]
    }`,
  itsPlaces: (name) => `${name}, its groups and the World`,
  pressCountry: 'Press a country to see its story.',
  countries: 'Countries',
  countPicked: (count) => `${count} of 10 picked`,
  clearPicked: 'Clear',
  pickedNote: 'Up to ten. Shift-click on a country, in any view, does the same.',
  notPicked: 'Not picked',
  seeOverTime: 'See them over time',
  worldAnd: (name) => `World and ${name}`,
  pickForLine: 'Pick a country here and it becomes “where”, with its line on this chart.',
  quarterlyWorldNote:
    'There is no line for the World or a group: too few countries report by quarter. Pick a country to see its quarters.',
  sentence: 'What the app shows',
  where: 'Where',
  when: 'When',
  inPlace: (place: PlaceId) => ({ preposition: 'in', name: PLACES_IN_TEXT_EN[place] }),
  latestFigure: (period) => `latest, ${period}`,
  latestFigures: (from, to) => `latest, ${from} to ${to}`,
  shortLatestFigures: 'latest figures',
  figureIn: (period) => `in ${period}`,
  figuresFrom: (from, to) => `from ${from} to ${to}`,
  changeSince: (from) => `change since ${from}`,
  pastChange: (from, to) => `in ${to}, change since ${from}`,
  changeOver: (years) => `change over about ${countYears(years)}`,
  pastChangeOver: (years, to) => `in ${to}, change over about ${countYears(years)}`,
  latestQuarter: (period) => `latest quarter, ${period}`,
  changeOnYear: 'change on a year earlier',
  statusOn: (year) => `on 31 December ${year}`,
  latestStatus: (year) => `latest, 31 December ${year}`,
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
  latest: 'Latest',
  latestFigureOnly: 'The latest figure',
  latestQuarterOnly: 'The latest quarter',
  latestStatusOnly: 'The latest status',
  figureOfYear: (year) => `The figure of ${year}`,
  figureUpTo: (year) => `The latest figure up to ${year}`,
  lawOnLastDay: (year) => `The law on 31 December ${year}`,
  span: (from, to) => `${from} to ${to}`,
  lastDay: (year) => `31 December ${year}`,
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
      'A law has a status, not a figure that goes up or down. Play the years to see it spread. Summary lists the latest changes.',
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
