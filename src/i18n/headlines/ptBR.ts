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
import { countYearsPtBR, PLACES_PT_BR } from '../places/ptBR';
import { OF_PLACES_PT_BR } from '../report/ptBR';

interface StatusSentence {
  article: 'o' | 'a';
  subject: string;
  status: string;
}

const NOUNS: Record<CountedNoun, string> = {
  countries: 'países',
  producers: 'países produtores',
  territories: 'países e territórios',
};
const BALANCES: Record<BalanceId, Record<Direction, string>> = {
  'current-account': {
    rise: 'A conta corrente teve superávit',
    fall: 'A conta corrente teve déficit',
  },
  'net-migration': {
    rise: 'Mais pessoas chegaram do que saíram',
    fall: 'Mais pessoas saíram do que chegaram',
  },
  'temperature-against-average': {
    rise: 'A temperatura ficou acima da média de 1991–2020',
    fall: 'A temperatura ficou abaixo da média de 1991–2020',
  },
};
const STATUS_SENTENCES: Record<StatusIndicatorId, StatusSentence> = {
  'same-sex-marriage': {
    article: 'o',
    subject: 'casamento entre pessoas do mesmo sexo',
    status: 'legal',
  },
  cannabis: { article: 'a', subject: 'cannabis para uso adulto', status: 'legal' },
  'medical-cannabis': {
    article: 'a',
    subject: 'cannabis medicinal',
    status: 'legal com receita médica',
  },
};
const LIST = new Intl.ListFormat('pt-BR');

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function inPlace(place: PlaceId): string {
  return OF_PLACES_PT_BR[place].replace(/^d/, 'n');
}

function nameCountries({ noun, place }: CountriesPhrase): string {
  if (place === 'world') return NOUNS[noun];
  if (isPowerId(place)) {
    const powers = PLACES_PT_BR.names[place].toLowerCase();
    return noun === 'producers' ? `${powers} produtoras` : powers;
  }
  return `${NOUNS[noun]} ${OF_PLACES_PT_BR[place]}`;
}

function countPlaceCountries({ count, noun, place }: PlaceCountPhrase): string {
  const plain = noun === 'territories' ? noun : 'countries';
  const one =
    place !== 'world' && isPowerId(place)
      ? PLACES_PT_BR.insideLabels[place].toLowerCase()
      : `${plain === 'territories' ? 'país ou território' : 'país'}${place === 'world' ? '' : ` ${OF_PLACES_PT_BR[place]}`}`;
  const many = nameCountries({ count, total: count, noun: plain, place, isWhole: false });
  return `${count} ${count === 1 ? one : many}`;
}

function describeCountries(phrase: CountriesPhrase): string {
  const { count, total, noun, place, isWhole } = phrase;
  const names = nameCountries(phrase);
  const isPower = place !== 'world' && isPowerId(place);
  if (count === total && total > 2 && (isWhole || place === 'world')) {
    return `${isPower ? 'todas as' : 'todos os'} ${total} ${names}`;
  }
  if (isWhole) {
    return `${count} ${isPower ? 'das' : 'dos'} ${total} ${names}`;
  }
  const isPartOfGroup = place !== 'world' && noun !== 'producers';
  return `${count} de ${total} ${names}${isPartOfGroup ? ' com dados' : ''}`;
}

function countCountries(count: number): string {
  return `${count} ${count === 1 ? 'país' : 'países'}`;
}

function joinCounts(counts: readonly (string | false)[]): string {
  const shown = counts.filter((count) => count !== false);
  return shown.length === 0 ? '' : `${capitalize(shown.join(', '))}.`;
}

export function createHeadlinePtBR(grammar: HeadlineGrammar): HeadlineWords {
  const { openChange, openLevel, getMoveVerb, getGrowthVerb } = grammar;
  return {
    sinceYearEarlier: 'em relação a um ano antes',
    overAboutYears: (years) => `em cerca de ${countYearsPtBR(years)}`,
    figuresBetween: (from, to) => `(dados de ${from} a ${to})`,
    describeMove: ({ indicatorId, direction, countries, when, isTie }) => {
      const tail = isTie ? `, e ${getMoveVerb(indicatorId, 'fall')} em outros tantos` : '';
      return `${openChange(indicatorId)} ${getMoveVerb(indicatorId, direction)} em ${describeCountries(countries)} ${when}${tail}.`;
    },
    describeGrowth: ({ indicatorId, direction, countries, when, isTie }) => {
      const tail = isTie ? `, e ${getGrowthVerb(indicatorId, 'fall')} em outros tantos` : '';
      return `${openLevel(indicatorId)} ${getGrowthVerb(indicatorId, direction)} em ${describeCountries(countries)} ${when}${tail}.`;
    },
    describeBalance: ({ indicatorId, direction, countries, when, isTie }) =>
      `${BALANCES[indicatorId][direction]} em ${describeCountries(countries)} ${when}${isTie ? ', e o contrário em outros tantos' : ''}.`,
    describeNoMove: (indicatorId, when) =>
      `${openChange(indicatorId)} não mudou em nenhum país ${when}.`,
    describeLevel: ({ indicatorId, value, place, period }) =>
      `${openLevel(indicatorId)} foi de ${value} ${inPlace(place)} em ${period}.`,
    describeRange: ({ indicatorId, low, high, countries, when }) => {
      const { total, isWhole, place } = countries;
      const article = place !== 'world' && isPowerId(place) ? 'nas' : 'nos';
      const where = `${isWhole ? article : 'em'} ${total} ${nameCountries(countries)}`;
      return `${openLevel(indicatorId)} ficou entre ${low} e ${high} ${where} ${when}.`;
    },
    describeStatus: (id, countries, pastYear) => {
      const { article, subject, status } = STATUS_SENTENCES[id];
      const where = describeCountries(countries);
      return pastYear === null
        ? `${article.toUpperCase()} ${subject} é ${status} em ${where}.`
        : `Em ${pastYear}, ${article} ${subject} era ${status} em ${where}.`;
    },
    describePeopleShare: (place, share) => `${share} da população ${OF_PLACES_PT_BR[place]} vive neles.`,
    describeNoShare: (place, share, needed) =>
      `Sem a parcela ${OF_PLACES_PT_BR[place]}: os países com dados somam ${share} das pessoas, e são precisos ${needed}.`,
    describeBandMove: ({ indicatorId, direction, from, to, count, when }) => {
      const where = `em ${countCountries(count)} ${when}`;
      const subject = openChange(indicatorId);
      if (direction === null) return `${subject} variou menos de ${to} ${where}.`;
      const size = to === null ? `${from} ou mais` : `entre ${from} e ${to}`;
      return `${subject} ${getMoveVerb(indicatorId, direction)} ${size} ${where}.`;
    },
    countPlaceCountries,
    describeBands: ({ names, ...phrase }) =>
      `${countPlaceCountries(phrase)}: ${names.join(', ou ')}.`,
    countVerdicts: ({ better, steady, worse }) =>
      joinCounts([
        better > 0 && `claramente melhor em ${better}`,
        steady > 0 && `quase igual em ${steady}`,
        worse > 0 && `pior em ${worse}`,
      ]),
    countMoves: ({ up, steady, down }) =>
      joinCounts([
        up > 0 && `alta clara em ${up}`,
        steady > 0 && `quase igual em ${steady}`,
        down > 0 && `queda em ${down}`,
      ]),
    countBelowFloor: (count, floor) =>
      count === 1
        ? `1 estava abaixo de ${floor} nos dois anos, onde uma variação não aparece.`
        : `${count} estavam abaixo de ${floor} nos dois anos, onde uma variação não aparece.`,
    countEstimates: (count, total) => {
      if (count === total) {
        return total === 1 ? 'O número é uma estimativa.' : `Os ${total} números são estimativas.`;
      }
      return `${count} dos ${total} números ${count === 1 ? 'é uma estimativa' : 'são estimativas'}.`;
    },
    countCountries,
    describeGroupChange: ({ value, direction, size, when }) => {
      const move = size === null ? 'quase sem variação' : `${direction === 'rise' ? 'alta' : 'queda'} de ${size}`;
      return `No conjunto: ${value}, ${move} ${when}.`;
    },
    describeCountry: (name, value) => `${name}, ${value}`,
    describePlace: (place, value) => `${PLACES_PT_BR.names[place]}: ${value}.`,
    describeExtremes: ({ highest, lowest, isMeasuredOnly }) => {
      const top = `${isMeasuredOnly ? 'O mais alto entre os medidos' : 'O mais alto'}: ${highest}.`;
      return lowest === null ? top : `${top} O mais baixo: ${lowest}.`;
    },
    listCountries: (names, others) =>
      `${LIST.format(others === 0 ? names : [...names, `mais ${others}`])}.`,
  };
}
