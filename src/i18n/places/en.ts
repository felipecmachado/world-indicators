import type { CoveragePhrase, PlaceWords } from '../phrases';

export const NUMBERS_EN: readonly string[] = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
];

export function countYearsEn(years: number): string {
  return `${NUMBERS_EN[years] ?? years} ${years === 1 ? 'year' : 'years'}`;
}

function describeEstimates(estimates: number): string {
  return estimates === 0 ? '' : ` (${estimates} ${estimates === 1 ? 'is an estimate' : 'are estimates'})`;
}

function describeMembers({ count, of, share, estimates, hasMembers }: CoveragePhrase): string {
  const members = `${count} of ${of} ${hasMembers ? 'members' : 'countries'}${describeEstimates(estimates)}`;
  return `${members}, ${share} of the group's population`;
}

const TEMPERATURE_NOT_AVERAGED =
  'Not averaged. An average weighted by population would not be the temperature of the whole.';

export const PLACES_EN: PlaceWords = {
  names: {
    world: 'World',
    g7: 'G7',
    g20: 'G20',
    eu: 'EU',
    brics: 'BRICS',
    greatpowers: 'Great powers',
    middlepowers: 'Middle powers',
    emergingpowers: 'Emerging powers',
    americas: 'Americas',
    africa: 'Africa',
    asia: 'Asia',
    europe: 'Europe',
    oceania: 'Oceania',
  },
  filterCountries: 'Filter countries',
  clearFilter: 'Clear the filter',
  choosePlace: 'Filter countries by group',
  everyone: 'Everyone',
  blocs: 'Blocs',
  powers: 'Powers',
  regions: 'Regions',
  verdict: 'Verdict',
  verdicts: {
    improving: 'Getting better',
    slowing: 'Better, but slower',
    steady: 'About the same',
    worsening: 'Getting worse',
    rising: 'Rising',
    falling: 'Falling',
  },
  noVerdict: 'No verdict',
  group: 'Group',
  groups: 'Groups',
  members: 'Members',
  countries: 'Countries',
  latest: 'Latest',
  groupOf: (count) => `Group of ${count} countries`,
  countTerritories: (count) => `${count} countries and territories`,
  insideLabels: {
    g7: 'G7 member',
    g20: 'G20 member',
    eu: 'EU member',
    brics: 'BRICS member',
    greatpowers: 'Great power',
    middlepowers: 'Middle power',
    emergingpowers: 'Emerging power',
    americas: 'In the Americas',
    africa: 'In Africa',
    asia: 'In Asia',
    europe: 'In Europe',
    oceania: 'In Oceania',
  },
  outsideBloc: 'Not in the group',
  outsidePowers: {
    greatpowers: 'Not a great power',
    middlepowers: 'Not a middle power',
    emergingpowers: 'Not an emerging power',
  },
  outsideRegion: 'Not in the region',
  onlyLabels: {
    g7: 'G7 members only',
    g20: 'G20 members only',
    eu: 'EU members only',
    brics: 'BRICS members only',
    greatpowers: 'Great powers only',
    middlepowers: 'Middle powers only',
    emergingpowers: 'Emerging powers only',
    americas: 'Only the Americas',
    africa: 'Only Africa',
    asia: 'Only Asia',
    europe: 'Only Europe',
    oceania: 'Only Oceania',
  },
  showAllCountries: 'Show all countries',
  openMembersInLedger: (count) => `Open these ${count} in the ranking`,
  openAllInLedger: 'Open all countries in the ranking',
  backTo: (name) => `Back to ${name}`,
  countBlocMembers: (count) => `The ${count} members`,
  countPowers: (count) => `The ${count} countries`,
  countRegionMembers: (count) => `The ${count} countries and territories`,
  counts: {
    improving: (count, slowing) =>
      slowing === 0
        ? `${count} getting better`
        : `${count} getting better, ${slowing} of them more slowly`,
    steady: (count) => `${count} about the same`,
    worsening: (count) => `${count} getting worse`,
    rising: (count) => `${count} rising`,
    falling: (count) => `${count} falling`,
    estimates: (count) =>
      count === 1 ? '1 of them an estimate' : `${count} of them estimates`,
    belowFloor: (count, floor) => `${count} below ${floor} in both years`,
    noOutput: (count) => `${count} at zero`,
    missing: (count) => `${count} without data`,
  },
  estimatedCaption: (caption) => `${caption}, mostly from estimates`,
  overYears: (years) => `in ${countYearsEn(years)}`,
  notAveraged: {
    inequality:
      'Not averaged. The Gini index describes how income is spread inside one country, and an average of several would not be the inequality of the whole.',
    temperature: TEMPERATURE_NOT_AVERAGED,
    'temperature-against-average': TEMPERATURE_NOT_AVERAGED,
    'real-house-prices':
      'Not averaged. An index only follows each country from its own starting point, so an average of several would not be the price of homes in the group.',
    'house-prices-to-income':
      'Not averaged. An index only follows each country from its own starting point, so an average of several would not say how homes compare with incomes in the group.',
    'electric-car-sales':
      'Not averaged. The figure is a share of cars sold, so the countries would have to be weighted by their sales, not by their people.',
  },
  notEnoughData: (share, needed) =>
    `Not enough data. The countries with a figure hold ${share} of the population, and it takes ${needed} to speak for them all.`,
  notEnoughForChange: (needed) =>
    `Not enough data to show the change. It takes countries with ${needed} of the population, each with a figure in both years.`,
  noRecentFigure: (period) =>
    `No recent figure. The latest year with enough data is ${period}, too old to count.`,
  windowNotOffered: 'This indicator has no change to judge over these years.',
  noChange: 'This indicator shows the latest figures only, with no change over time.',
  noOutput: 'The total was zero in both years.',
  average: (coverage) => `Average weighted by population: ${describeMembers(coverage)}.`,
  sum: (coverage) => `Sum of ${describeMembers(coverage)}.`,
  density: (coverage) => `People divided by land area: ${describeMembers(coverage)}.`,
  worldFromSource: 'The world figure is the one the source gives.',
  worldEstimates: (count, of) =>
    `Of the ${of} countries and territories with a figure, ${count} ${count === 1 ? 'has' : 'have'} an estimate.`,
  worldComputed: ({ count, of, share, estimates }) =>
    `The source gives no world figure, so it is computed here from ${count} of ${of} countries and territories${describeEstimates(estimates)}, ${share} of the world population, each weighted by its population.`,
  'status-share': (coverage) =>
    `People who live where the status is “Legal”, as a share of the people of ${describeMembers(coverage)}. A country where it is legal only in parts adds nothing.`,
  worldStatusShare: ({ count, of, share }) =>
    `The source gives no world figure. The app divides the people who live where the status is “Legal” by the people of ${count} of the ${of} countries and territories with a population figure, ${share} of the world population. A country where it is legal only in parts adds nothing.`,
  todaysMembers: "Today's members count in every year.",
  sameCountries: 'The same countries count in every year.',
  powerOrigins: {
    greatpowers:
      "The app's own list, since no official one exists: the five permanent members of the UN Security Council, Germany and Japan.",
    middlepowers:
      "The app's own list, since no official one exists: the G20 members that are not great powers here, and Spain, the G20's permanent guest.",
    emergingpowers:
      "The app's own list, since no official one exists: the G20 members that the IMF classes as emerging economies.",
  },
  latestWithin: (years) => `Each country counts with its latest figure in ${countYearsEn(years)}.`,
  yearlyFigures: 'Yearly figures, because the quarterly ones cannot be averaged.',
  describeChart: (title, from, to) => `${title}, ${from} to ${to}.`,
};
