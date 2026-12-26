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

function describeMembers({ count, of, share }: CoveragePhrase): string {
  return `${count} of ${of} members, ${share} of the group's population`;
}

export const PLACES_EN: PlaceWords = {
  names: {
    world: 'World',
    g7: 'G7',
    g20: 'G20',
    eu: 'EU',
    brics: 'BRICS',
    americas: 'Americas',
    africa: 'Africa',
    asia: 'Asia',
    europe: 'Europe',
    oceania: 'Oceania',
  },
  changePlace: 'Change place',
  choosePlace: 'Choose a place',
  everyone: 'Everyone',
  blocs: 'Blocs',
  regions: 'Regions',
  verdict: 'Verdict',
  verdicts: {
    improving: 'Improving',
    slowing: 'Slowing',
    steady: 'Steady',
    worsening: 'Worsening',
    rising: 'Rising',
    falling: 'Falling',
  },
  noVerdict: 'No verdict',
  group: 'Group',
  groups: 'Groups',
  members: 'Members',
  latest: 'Latest',
  groupOf: (count) => `Group of ${count} countries`,
  countTerritories: (count) => `${count} countries and territories`,
  insideLabels: {
    g7: 'G7 member',
    g20: 'G20 member',
    eu: 'EU member',
    brics: 'BRICS member',
    americas: 'In the Americas',
    africa: 'In Africa',
    asia: 'In Asia',
    europe: 'In Europe',
    oceania: 'In Oceania',
  },
  outsideBloc: 'Not in the group',
  outsideRegion: 'Not in the region',
  onlyLabels: {
    g7: 'G7 members only',
    g20: 'G20 members only',
    eu: 'EU members only',
    brics: 'BRICS members only',
    americas: 'Only the Americas',
    africa: 'Only Africa',
    asia: 'Only Asia',
    europe: 'Only Europe',
    oceania: 'Only Oceania',
  },
  showAllCountries: 'Show all countries',
  openMembersInLedger: (count) => `Open these ${count} in the ledger`,
  openAllInLedger: 'Open all countries in the ledger',
  backTo: (name) => `Back to ${name}`,
  countBlocMembers: (count) => `The ${count} members`,
  countRegionMembers: (count) => `The ${count} countries and territories`,
  counts: {
    improving: (count, slowing) =>
      slowing === 0 ? `${count} improving` : `${count} improving, ${slowing} of them slowing`,
    steady: (count) => `${count} steady`,
    worsening: (count) => `${count} worsening`,
    rising: (count) => `${count} rising`,
    falling: (count) => `${count} falling`,
    noOutput: (count) => `${count} at zero`,
    missing: (count) => `${count} without data`,
  },
  overYears: (years) => `in ${countYearsEn(years)}`,
  notAveraged:
    'Not averaged. The Gini index describes how income is spread inside one country, and an average of several would not be the inequality of the whole.',
  notEnoughData: (share, needed) =>
    `Not enough data. The members with a figure hold ${share} of the population, and it takes ${needed} to speak for them all.`,
  notEnoughForChange: (needed) =>
    `Not enough data to show the change. It takes members with ${needed} of the population, each with a figure in both years.`,
  noRecentFigure: (period) =>
    `No recent figure. The latest year with enough data is ${period}, too old to count.`,
  windowNotOffered: 'This indicator has no change to judge over these years.',
  noOutput: 'The total was zero in both years.',
  average: (coverage) => `Average weighted by population: ${describeMembers(coverage)}.`,
  sum: (coverage) => `Sum of ${describeMembers(coverage)}.`,
  density: (coverage) => `People divided by land area: ${describeMembers(coverage)}.`,
  worldFromSource: 'The world figure is the one the source gives.',
  worldComputed: ({ count, of, share }) =>
    `The source gives no world figure, so it is computed here from ${count} of ${of} countries and territories, ${share} of the world population, each weighted by its population.`,
  todaysMembers: "Today's members count in every year.",
  latestWithin: (years) => `Each country counts with its latest figure in ${countYearsEn(years)}.`,
  yearlyFigures: 'Yearly figures, because the quarterly ones cannot be averaged.',
  describeChart: (title, from, to) => `${title}, ${from} to ${to}.`,
};
