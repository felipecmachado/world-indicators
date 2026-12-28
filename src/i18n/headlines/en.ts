import { isPowerId } from '../../indicators/places';
import type { BalanceId, StatusIndicatorId } from '../../indicators/types';
import type {
  CountedNoun,
  CountriesPhrase,
  Direction,
  HeadlineGrammar,
  HeadlineWords,
  PlaceCountPhrase,
} from '../phrases';
import { countYearsEn, PLACES_EN } from '../places/en';
import { PLACES_IN_TEXT_EN } from '../report/en';

interface StatusSentence {
  subject: string;
  status: string;
}

const NOUNS: Record<CountedNoun, string> = {
  countries: 'countries',
  producers: 'producing countries',
  territories: 'countries and territories',
};
const BALANCES: Record<BalanceId, Record<Direction, string>> = {
  'current-account': {
    rise: 'The current account was in surplus',
    fall: 'The current account was in deficit',
  },
  'net-migration': {
    rise: 'More people arrived than left',
    fall: 'More people left than arrived',
  },
  'temperature-against-average': {
    rise: 'The temperature was above the 1991–2020 average',
    fall: 'The temperature was below the 1991–2020 average',
  },
};
const STATUS_SENTENCES: Record<StatusIndicatorId, StatusSentence> = {
  'same-sex-marriage': { subject: 'same-sex marriage', status: 'legal' },
  cannabis: { subject: 'cannabis for adult use', status: 'legal' },
  'medical-cannabis': { subject: 'medical cannabis', status: 'legal by prescription' },
};
const LIST = new Intl.ListFormat('en-GB');

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function nameCountries({ noun, place }: CountriesPhrase): string {
  if (place === 'world') return NOUNS[noun];
  if (isPowerId(place)) {
    const powers = PLACES_EN.names[place].toLowerCase();
    return noun === 'producers' ? `producing ${powers}` : powers;
  }
  return `${NOUNS[noun]} of ${PLACES_IN_TEXT_EN[place]}`;
}

function countPlaceCountries({ count, noun, place }: PlaceCountPhrase): string {
  const plain = noun === 'territories' ? noun : 'countries';
  const one =
    place !== 'world' && isPowerId(place)
      ? PLACES_EN.insideLabels[place].toLowerCase()
      : `${plain === 'territories' ? 'country or territory' : 'country'}${place === 'world' ? '' : ` of ${PLACES_IN_TEXT_EN[place]}`}`;
  const many = nameCountries({ count, total: count, noun: plain, place, isWhole: false });
  return `${count} ${count === 1 ? one : many}`;
}

function describeCountries(phrase: CountriesPhrase): string {
  const { count, total, noun, place, isWhole } = phrase;
  const names = nameCountries(phrase);
  if (count === total && total > 2 && (isWhole || place === 'world')) return `all ${total} ${names}`;
  if (isWhole) return `${count} of the ${total} ${names}`;
  const isPartOfGroup = place !== 'world' && noun !== 'producers';
  return `${count} of ${total} ${names}${isPartOfGroup ? ' with data' : ''}`;
}

function countCountries(count: number): string {
  return `${count} ${count === 1 ? 'country' : 'countries'}`;
}

function joinCounts(counts: readonly (string | false)[]): string {
  const shown = counts.filter((count) => count !== false);
  return shown.length === 0 ? '' : `${capitalize(shown.join(', '))}.`;
}

export function createHeadlineEn(grammar: HeadlineGrammar): HeadlineWords {
  const { openChange, openLevel, getMoveVerb, getGrowthVerb } = grammar;
  return {
    sinceYearEarlier: 'compared with a year earlier',
    overAboutYears: (years) => `over about ${years === 1 ? 'a year' : countYearsEn(years)}`,
    figuresBetween: (from, to) => `(figures from ${from} to ${to})`,
    describeMove: ({ indicatorId, direction, countries, when, isTie }) => {
      const tail = isTie ? `, and ${getMoveVerb(indicatorId, 'fall')} in as many` : '';
      return `${openChange(indicatorId)} ${getMoveVerb(indicatorId, direction)} in ${describeCountries(countries)} ${when}${tail}.`;
    },
    describeGrowth: ({ indicatorId, direction, countries, when, isTie }) => {
      const tail = isTie ? `, and ${getGrowthVerb(indicatorId, 'fall')} in as many` : '';
      return `${openLevel(indicatorId)} ${getGrowthVerb(indicatorId, direction)} in ${describeCountries(countries)} ${when}${tail}.`;
    },
    describeBalance: ({ indicatorId, direction, countries, when, isTie }) =>
      `${BALANCES[indicatorId][direction]} in ${describeCountries(countries)} ${when}${isTie ? ', and the opposite in as many' : ''}.`,
    describeNoMove: (indicatorId, when) =>
      `${openChange(indicatorId)} did not change in any country ${when}.`,
    describeLevel: ({ indicatorId, value, place, period }) =>
      `${openLevel(indicatorId)} was ${value} in ${PLACES_IN_TEXT_EN[place]} in ${period}.`,
    describeRange: ({ indicatorId, low, high, countries, when }) => {
      const { total, isWhole } = countries;
      const where = `${isWhole ? 'the ' : ''}${total} ${nameCountries(countries)}`;
      return `${openLevel(indicatorId)} was between ${low} and ${high} in ${where} ${when}.`;
    },
    describeStatus: (id, countries, pastYear) => {
      const { subject, status } = STATUS_SENTENCES[id];
      const where = describeCountries(countries);
      return pastYear === null
        ? `${capitalize(subject)} is ${status} in ${where}.`
        : `In ${pastYear}, ${subject} was ${status} in ${where}.`;
    },
    describePeopleShare: (place, share) =>
      `${share} of the population of ${PLACES_IN_TEXT_EN[place]} lives there.`,
    describeNoShare: (place, share, needed) =>
      `No share for ${PLACES_IN_TEXT_EN[place]}: the countries with data hold ${share} of the people, and it takes ${needed}.`,
    describeBandMove: ({ indicatorId, direction, from, to, count, when }) => {
      const where = `in ${countCountries(count)} ${when}`;
      const subject = openChange(indicatorId);
      if (direction === null) return `${subject} moved by less than ${to} ${where}.`;
      const size = to === null ? `${from} or more` : `${from} to ${to}`;
      return `${subject} ${getMoveVerb(indicatorId, direction)} by ${size} ${where}.`;
    },
    countPlaceCountries,
    describeBands: ({ names, ...phrase }) =>
      `${countPlaceCountries(phrase)}: ${names.join(', or ')}.`,
    countVerdicts: ({ better, steady, worse }) =>
      joinCounts([
        better > 0 && `clearly better in ${better}`,
        steady > 0 && `about the same in ${steady}`,
        worse > 0 && `worse in ${worse}`,
      ]),
    countMoves: ({ up, steady, down }) =>
      joinCounts([
        up > 0 && `clearly up in ${up}`,
        steady > 0 && `about the same in ${steady}`,
        down > 0 && `down in ${down}`,
      ]),
    countBelowFloor: (count, floor) =>
      count === 1
        ? `1 was below ${floor} in both years, where a change does not show.`
        : `${count} were below ${floor} in both years, where a change does not show.`,
    countEstimates: (count, total) => {
      if (count === total) {
        if (total === 1) return 'The figure is an estimate.';
        return total === 2 ? 'Both figures are estimates.' : `All ${total} figures are estimates.`;
      }
      return `${count} of the ${total} figures ${count === 1 ? 'is an estimate' : 'are estimates'}.`;
    },
    countCountries,
    describeGroupChange: ({ value, direction, size, when }) => {
      const move = size === null ? 'with almost no change' : `${direction === 'rise' ? 'up' : 'down'} ${size}`;
      return `As a group: ${value}, ${move} ${when}.`;
    },
    describeCountry: (name, value) => `${name}, ${value}`,
    describePlace: (place, value) => `${capitalize(PLACES_IN_TEXT_EN[place])}: ${value}.`,
    describeExtremes: ({ highest, lowest, isMeasuredOnly }) => {
      const top = `${isMeasuredOnly ? 'Highest measured' : 'Highest'}: ${highest}.`;
      return lowest === null ? top : `${top} Lowest: ${lowest}.`;
    },
    listCountries: (names, others) =>
      `${LIST.format(others === 0 ? names : [...names, `${others} more`])}.`,
  };
}
