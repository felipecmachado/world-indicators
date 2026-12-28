import { isPowerId, type PlaceId } from '../../indicators/places';
import type { BalanceId, StatusIndicatorId } from '../../indicators/types';
import type {
  CountedNoun,
  CountriesPhrase,
  Direction,
  HeadlineGrammar,
  HeadlineWords,
  PlaceCountPhrase,
} from '../phrases';
import { countYearsEs, PLACES_ES } from '../places/es';
import { OF_PLACES_ES } from '../report/es';
import { withArticle } from '../spanishArticle';

interface StatusSentence {
  article: 'el' | 'la';
  subject: string;
  status: string;
}

const NOUNS: Record<CountedNoun, string> = {
  countries: 'países',
  producers: 'países productores',
  territories: 'países y territorios',
};
const BALANCES: Record<BalanceId, Record<Direction, string>> = {
  'current-account': {
    rise: 'La cuenta corriente tuvo superávit',
    fall: 'La cuenta corriente tuvo déficit',
  },
  'net-migration': {
    rise: 'Llegaron más personas de las que se fueron',
    fall: 'Se fueron más personas de las que llegaron',
  },
  'temperature-against-average': {
    rise: 'La temperatura estuvo por encima de la media de 1991–2020',
    fall: 'La temperatura estuvo por debajo de la media de 1991–2020',
  },
};
const STATUS_SENTENCES: Record<StatusIndicatorId, StatusSentence> = {
  'same-sex-marriage': {
    article: 'el',
    subject: 'matrimonio entre personas del mismo sexo',
    status: 'legal',
  },
  cannabis: { article: 'el', subject: 'cannabis para uso adulto', status: 'legal' },
  'medical-cannabis': {
    article: 'el',
    subject: 'cannabis medicinal',
    status: 'legal con receta médica',
  },
};
const LIST = new Intl.ListFormat('es');

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function inPlace(place: PlaceId): string {
  return OF_PLACES_ES[place].replace(/^del /, 'en el ').replace(/^de /, 'en ');
}

function nameCountries({ noun, place }: CountriesPhrase): string {
  if (place === 'world') return NOUNS[noun];
  if (isPowerId(place)) {
    const powers = PLACES_ES.names[place].toLowerCase();
    return noun === 'producers' ? `${powers} productoras` : powers;
  }
  return `${NOUNS[noun]} ${OF_PLACES_ES[place]}`;
}

function countPlaceCountries({ count, noun, place }: PlaceCountPhrase): string {
  const plain = noun === 'territories' ? noun : 'countries';
  const one =
    place !== 'world' && isPowerId(place)
      ? PLACES_ES.insideLabels[place].toLowerCase()
      : `${plain === 'territories' ? 'país o territorio' : 'país'}${place === 'world' ? '' : ` ${OF_PLACES_ES[place]}`}`;
  const many = nameCountries({ count, total: count, noun: plain, place, isWhole: false });
  return `${count} ${count === 1 ? one : many}`;
}

function describeCountries(phrase: CountriesPhrase): string {
  const { count, total, noun, place, isWhole } = phrase;
  const names = nameCountries(phrase);
  const isPower = place !== 'world' && isPowerId(place);
  if (count === total && total > 2 && (isWhole || place === 'world')) {
    return `${isPower ? 'las' : 'los'} ${total} ${names}`;
  }
  if (isWhole) {
    return `${count} de ${isPower ? 'las' : 'los'} ${total} ${names}`;
  }
  const isPartOfGroup = place !== 'world' && noun !== 'producers';
  return `${count} de ${total} ${names}${isPartOfGroup ? ' con datos' : ''}`;
}

function countCountries(count: number): string {
  return `${count} ${count === 1 ? 'país' : 'países'}`;
}

function joinCounts(counts: readonly (string | false)[]): string {
  const shown = counts.filter((count) => count !== false);
  return shown.length === 0 ? '' : `${capitalize(shown.join(', '))}.`;
}

export function createHeadlineEs(grammar: HeadlineGrammar): HeadlineWords {
  const { openChange, openLevel, getMoveVerb, getGrowthVerb } = grammar;
  return {
    sinceYearEarlier: 'respecto a un año antes',
    overAboutYears: (years) => `en cerca de ${countYearsEs(years)}`,
    figuresBetween: (from, to) => `(cifras de ${from} a ${to})`,
    describeMove: ({ indicatorId, direction, countries, when, isTie }) => {
      const tail = isTie ? `, y ${getMoveVerb(indicatorId, 'fall')} en otros tantos` : '';
      return `${openChange(indicatorId)} ${getMoveVerb(indicatorId, direction)} en ${describeCountries(countries)} ${when}${tail}.`;
    },
    describeGrowth: ({ indicatorId, direction, countries, when, isTie }) => {
      const tail = isTie ? `, y ${getGrowthVerb(indicatorId, 'fall')} en otros tantos` : '';
      return `${openLevel(indicatorId)} ${getGrowthVerb(indicatorId, direction)} en ${describeCountries(countries)} ${when}${tail}.`;
    },
    describeBalance: ({ indicatorId, direction, countries, when, isTie }) =>
      `${BALANCES[indicatorId][direction]} en ${describeCountries(countries)} ${when}${isTie ? ', y lo contrario en otros tantos' : ''}.`,
    describeNoMove: (indicatorId, when) =>
      `${openChange(indicatorId)} no cambió en ningún país ${when}.`,
    describeLevel: ({ indicatorId, value, place, period }) =>
      `${openLevel(indicatorId)} fue ${withArticle('de', value)} ${inPlace(place)} en ${period}.`,
    describeRange: ({ indicatorId, low, high, countries, when }) => {
      const { total, isWhole, place } = countries;
      const article = place !== 'world' && isPowerId(place) ? 'las ' : 'los ';
      const where = `${isWhole ? article : ''}${total} ${nameCountries(countries)}`;
      return `${openLevel(indicatorId)} estuvo entre ${low} y ${high} en ${where} ${when}.`;
    },
    describeStatus: (id, countries, pastYear) => {
      const { article, subject, status } = STATUS_SENTENCES[id];
      const where = describeCountries(countries);
      return pastYear === null
        ? `${capitalize(article)} ${subject} es ${status} en ${where}.`
        : `En ${pastYear}, ${article} ${subject} era ${status} en ${where}.`;
    },
    describePeopleShare: (place, share) =>
      `El ${share} de la población ${OF_PLACES_ES[place]} vive en ellos.`,
    describeNoShare: (place, share, needed) =>
      `Sin la parte ${OF_PLACES_ES[place]}: los países con datos suman el ${share} de las personas, y hace falta el ${needed}.`,
    describeBandMove: ({ indicatorId, direction, from, to, count, when }) => {
      const where = `en ${countCountries(count)} ${when}`;
      const subject = openChange(indicatorId);
      if (direction === null) return `${subject} varió menos de ${to} ${where}.`;
      const size = to === null ? `${from} o más` : `entre ${from} y ${to}`;
      return `${subject} ${getMoveVerb(indicatorId, direction)} ${size} ${where}.`;
    },
    countPlaceCountries,
    describeBands: ({ names, ...phrase }) =>
      `${countPlaceCountries(phrase)}: ${names.join(', o ')}.`,
    countVerdicts: ({ better, steady, worse }) =>
      joinCounts([
        better > 0 && `claramente mejor en ${better}`,
        steady > 0 && `casi igual en ${steady}`,
        worse > 0 && `peor en ${worse}`,
      ]),
    countMoves: ({ up, steady, down }) =>
      joinCounts([
        up > 0 && `aumento claro en ${up}`,
        steady > 0 && `casi igual en ${steady}`,
        down > 0 && `caída en ${down}`,
      ]),
    countBelowFloor: (count, floor) =>
      count === 1
        ? `1 estaba por debajo ${withArticle('de', floor)} en los dos años, donde una variación no se ve.`
        : `${count} estaban por debajo ${withArticle('de', floor)} en los dos años, donde una variación no se ve.`,
    countEstimates: (count, total) => {
      if (count === total) {
        return total === 1
          ? 'La cifra es una estimación.'
          : `Las ${total} cifras son estimaciones.`;
      }
      return `${count} de las ${total} cifras ${count === 1 ? 'es una estimación' : 'son estimaciones'}.`;
    },
    countCountries,
    describeGroupChange: ({ value, direction, size, when }) => {
      const move =
        size === null
          ? 'casi sin variación'
          : `${direction === 'rise' ? 'un aumento' : 'una caída'} ${withArticle('de', size)}`;
      return `En conjunto: ${value}, ${move} ${when}.`;
    },
    describeCountry: (name, value) => `${name}, ${value}`,
    describePlace: (place, value) => `${PLACES_ES.names[place]}: ${value}.`,
    describeExtremes: ({ highest, lowest, isMeasuredOnly }) => {
      const top = `${isMeasuredOnly ? 'La más alta entre las medidas' : 'La más alta'}: ${highest}.`;
      return lowest === null ? top : `${top} La más baja: ${lowest}.`;
    },
    listCountries: (names, others) =>
      `${LIST.format(others === 0 ? names : [...names, `${others} más`])}.`,
  };
}
