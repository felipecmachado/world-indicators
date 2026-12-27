import type { StatusWords } from '../phrases';

function countPlaces(count: number): string {
  return count === 1 ? 'country or territory' : 'countries and territories';
}

export const STATUSES_EN: StatusWords = {
  names: {
    legal: 'Legal',
    'court-ruling': 'Allowed by a court ruling',
    parts: 'Legal in parts of the country',
    unions: 'Civil unions only',
    tolerated: 'Tolerated or in trials',
    'not-legal': 'Not legal',
    prescription: 'Legal by prescription',
    products: 'Specific products only',
    'no-programme': 'No programme found',
  },
  status: 'Status',
  sinceHead: 'Since',
  since: (year) => `since ${year}`,
  sinceOrEarlier: (year) => `since ${year} or earlier`,
  orEarlier: (year) => `${year} or earlier`,
  startNotConfirmed: 'start year not confirmed',
  endNotConfirmed: 'end year not confirmed',
  notConfirmed: 'Not confirmed',
  onLastDay: (year) => `On 31 December ${year}`,
  showSource: 'Show the source',
  statusByYear: 'Status by year',
  countriesByStatus: 'Countries by status',
  describeCountry: (count, year) =>
    count === 1
      ? `The only country or territory with this status in ${year}.`
      : `One of ${count} countries and territories with this status in ${year}.`,
  describeRun: (status, from, to) => (from === to ? `${status}, ${from}` : `${status}, ${from} to ${to}`),
  countLegal: {
    'same-sex-marriage': (count) => `${countPlaces(count)} where same-sex marriage is legal`,
    cannabis: (count) => `${countPlaces(count)} where cannabis for adult use is legal`,
    'medical-cannabis': (count) =>
      `${countPlaces(count)} where cannabis is legal by prescription`,
  },
  shareTitles: {
    'same-sex-marriage': 'Share of people who live where same-sex marriage is legal',
    cannabis: 'Share of people who live where cannabis for adult use is legal',
    'medical-cannabis': 'Share of people who live where cannabis is legal by prescription',
  },
  ofPeople: {
    'same-sex-marriage': 'of the people live where it is legal,',
    cannabis: 'of the people live where it is legal,',
    'medical-cannabis': 'of the people live where it is legal by prescription,',
  },
  ofWorldPeople: "of the world's people live there",
  recentChanges: 'Most recent changes of status',
  year: 'Year',
  describeChange: (from, to) => `${from} → ${to}`,
  noChanges: 'No country has changed its status since 2000.',
  rules: {
    'same-sex-marriage':
      '“Legal in parts” means that some states or regions have it. “Civil unions only” means that couples can register a union in the whole country, but not marry. Unions in some regions only, and couples recognised without registering, count as “not legal”.',
    cannabis:
      '“Legal” takes a law in force under which an adult pays no fine of any kind for having a set amount, and has a lawful way to get it: growing it at home or buying it. “Allowed by a court ruling”: a top court struck down the ban and no such law exists yet. “Legal in parts”: a law of a state or territory. “Tolerated or in trials”: against the law, but by official policy not prosecuted, or sold in official trials. Medical use only, fines, tickets, and police who just look away all count as “not legal”.',
    'medical-cannabis':
      "“Legal by prescription”: patients can get cannabis, or preparations with THC, with a doctor's prescription or authorisation through a regulated route, not only one or two licensed medicines. “Legal in parts”: programmes of states, not of the whole country. “Specific products only”: licensed medicines such as nabiximols or dronabinol, or products with CBD alone. It is recorded only as a country's current status, so an earlier period of this kind shows as “no programme found”. CBD sold without prescription, hemp, closed trials and permits granted case by case do not count.",
  },
  describeReading: (firstStatus) =>
    `There is no better side here: a darker colour only means a more permissive law. The figure of a group is the share of its people who live where the status is “${firstStatus}”.`,
  describePace: (first, last, count) =>
    `One status a year, ${first} to ${last}, as it was on 31 December. The latest map has a status for ${count} countries and territories.`,
  updates: {
    'same-sex-marriage': (month) => `This version of the dataset is from ${month}.`,
    cannabis: (month) => `The list was last checked in ${month}.`,
    'medical-cannabis': (month) => `The list was last checked in ${month}.`,
  },
};
