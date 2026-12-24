import type { IndicatorId, ValueStyle } from '../../indicators/types';
import type { ChangeEndPhrase, Direction, RankEnd, RankPhrase } from '../phrases';
import type { Messages } from './en';

type Article = 'el' | 'la';

interface MoveWords {
  verb: string;
  noun: string;
  article: Article;
}

interface Grammar {
  article: Article;
  subject: string;
  moves: Record<Direction, MoveWords>;
}

const RISE_AND_FALL: Record<Direction, MoveWords> = {
  rise: { verb: 'subió', noun: 'aumento', article: 'el' },
  fall: { verb: 'bajó', noun: 'caída', article: 'la' },
};
const GROWTH: Record<Direction, MoveWords> = {
  rise: { verb: 'creció', noun: 'crecimiento', article: 'el' },
  fall: { verb: 'se contrajo', noun: 'contracción', article: 'la' },
};
const UNEMPLOYMENT: Grammar = { article: 'el', subject: 'desempleo', moves: RISE_AND_FALL };
const GDP: Grammar = { article: 'el', subject: 'PIB per cápita', moves: GROWTH };
const INFLATION: Grammar = { article: 'la', subject: 'inflación', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = {
  article: 'la',
  subject: 'esperanza de vida',
  moves: RISE_AND_FALL,
};

const GRAMMAR: Record<IndicatorId, Grammar> = {
  'unemployment-rate': UNEMPLOYMENT,
  'unemployment-trend': UNEMPLOYMENT,
  'unemployment-latest-quarter': UNEMPLOYMENT,
  'unemployment-quarter-change': UNEMPLOYMENT,
  'gdp-per-capita': GDP,
  'gdp-per-capita-growth': GDP,
  inflation: INFLATION,
  'inflation-trend': INFLATION,
  'life-expectancy': LIFE_EXPECTANCY,
  'life-expectancy-trend': LIFE_EXPECTANCY,
};

const LEVEL_WORDS: Record<RankEnd, Record<Article, string>> = {
  highest: { el: 'más alto', la: 'más alta' },
  lowest: { el: 'más bajo', la: 'más baja' },
};
const OPENING_ARTICLES: Record<Article, string> = { el: 'El', la: 'La' };
const INDEFINITE_ARTICLES: Record<Article, string> = { el: 'un', la: 'una' };
const ORDINAL_SIGNS: Record<Article, string> = { el: '.º', la: '.ª' };
const POSITIVE_PERCENT = /^\d.*%$/;
const CHANGE_UNITS: Record<ValueStyle, string> = { percent: 'puntos', years: 'años', money: '' };
const LIST = new Intl.ListFormat('es');

function openSentence({ article, subject }: Grammar): string {
  return `${OPENING_ARTICLES[article]} ${subject}`;
}

function withArticle(preposition: string, value: string): string {
  if (!POSITIVE_PERCENT.test(value)) return `${preposition} ${value}`;
  return preposition === 'en' ? `en el ${value}` : `${preposition}l ${value}`;
}

function describePlace(position: number, article: Article): string {
  return position === 1 ? article : `${article} ${position}${ORDINAL_SIGNS[article]}`;
}

function describeRivals({ isSurveyOnly }: RankPhrase): string {
  return isSurveyOnly ? 'países con datos de encuestas' : 'países';
}

function describeTie({ tiedWith }: RankPhrase): string {
  if (tiedWith === 0) return '';
  return tiedWith === 1 ? ', en empate con otro país' : `, en empate con otros ${tiedWith}`;
}

function describeRank(rank: RankPhrase, article: Article, superlative: string): string {
  const place = `${describePlace(rank.position, article)} ${superlative}`;
  return `${place} entre ${rank.total} ${describeRivals(rank)}${describeTie(rank)}`;
}

function describeMoveRank(rank: RankPhrase, { noun, article }: MoveWords): string {
  if (!rank.isBehindMost) return describeRank(rank, article, `mayor ${noun}`);
  const smaller = `${INDEFINITE_ARTICLES[article]} ${noun} menor que ${article}`;
  return `${smaller} de ${rank.position - 1} de los ${rank.total} ${describeRivals(rank)}`;
}

function describeEnd(preposition: string, { value, period }: ChangeEndPhrase): string {
  const end = withArticle(preposition, value);
  return period === null ? end : `${end} en ${period}`;
}

function describeEnds(from: ChangeEndPhrase, to: ChangeEndPhrase): string {
  return `${describeEnd('de', from)} ${describeEnd('a', to)}`;
}

function describeGap(estimatedPeriods: readonly string[]): string {
  const periods = estimatedPeriods.length > 1 ? 'esos años' : estimatedPeriods[0];
  return `No hay datos de encuestas nacionales para ${periods}.`;
}

export const es: Messages = {
  language: 'es',
  locale: 'es',
  brand: 'Indicadores Mundiales',
  quarterLetter: 'T',
  units: { currency: 'US$\u00a0', percent: '\u00a0%', thousand: '\u00a0mil', years: ' años' },
  getChangeUnit: (style) => CHANGE_UNITS[style],
  populationScales: [
    { from: 1e9, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
  ],

  indicators: {
    'unemployment-rate': {
      name: 'Tasa de desempleo',
      unit: '% de la fuerza de trabajo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'paro desocupación',
    },
    'unemployment-trend': {
      name: 'Tendencia del desempleo',
      unit: 'puntos porcentuales',
      low: 'A la baja',
      high: 'Al alza',
      keywords: 'paro desocupación',
    },
    'unemployment-latest-quarter': {
      name: 'Tasa de desempleo, último trimestre',
      unit: '% de la fuerza de trabajo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'paro desocupación trimestral',
    },
    'unemployment-quarter-change': {
      name: 'Desempleo, variación en un año',
      unit: 'puntos porcentuales',
      low: 'A la baja',
      high: 'Al alza',
      keywords: 'paro desocupación tendencia trimestral trimestre',
    },
    'gdp-per-capita': {
      name: 'PIB per cápita',
      unit: 'US$ corrientes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'producto interno interior bruto renta ingreso',
    },
    'gdp-per-capita-growth': {
      name: 'Crecimiento del PIB per cápita',
      unit: 'variación anual en %',
      low: 'En contracción',
      high: 'En crecimiento',
      keywords: 'producto interno interior bruto',
    },
    inflation: {
      name: 'Inflación',
      unit: 'precios al consumidor, % anual',
      low: 'Menor',
      high: 'Mayor',
      keywords: '',
    },
    'inflation-trend': {
      name: 'Tendencia de la inflación',
      unit: 'puntos porcentuales',
      low: 'A la baja',
      high: 'Al alza',
      keywords: '',
    },
    'life-expectancy': {
      name: 'Esperanza de vida',
      unit: 'años al nacer',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'expectativa',
    },
    'life-expectancy-trend': {
      name: 'Tendencia de la esperanza de vida',
      unit: 'años',
      low: 'A la baja',
      high: 'Al alza',
      keywords: 'expectativa',
    },
  },
  categories: { labour: 'Trabajo', economy: 'Economía', health: 'Salud' },
  population: 'Población',
  continents: {
    Africa: 'África',
    Asia: 'Asia',
    Europe: 'Europa',
    'North America': 'América del Norte',
    'South America': 'América del Sur',
    Oceania: 'Oceanía',
    'Seven seas (open ocean)': 'Siete mares',
  },

  noData: 'Sin datos',
  world: 'Mundo',
  estimate: 'Estimación',
  markEstimate: (value) => `${value} est.`,

  describeRange: (from, to) => {
    if (from !== null && to !== null) return `de ${from} a ${to}`;
    if (to !== null) return `por debajo de ${to}`;
    return from === null ? 'cualquier valor' : `${from} o más`;
  },
  describeChangeUnit: (from, to, unit) => `Variación ${from} → ${to}, ${unit}`,
  describeQuarterUnit: (from, to, unit) => `Último trimestre, de ${from} a ${to}, ${unit}`,

  inPeriod: (period) => `en ${period}`,
  sincePeriod: (period) => `desde ${period}`,
  estimatedCaption: (caption) => `${caption}, estimación de la OIT`,

  describeLevel: ({ indicatorId, value, period, end, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, LEVEL_WORDS[end][grammar.article]);
    return `${openSentence(grammar)} fue ${withArticle('de', value)} en ${period}, ${ranking}.`;
  },
  describeChange: ({ indicatorId, direction, from, to, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    return `${openSentence(grammar)} ${move.verb} ${describeEnds(from, to)}, ${ranking}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }) => {
    const subject = openSentence(GRAMMAR[indicatorId]);
    return `${subject} se mantuvo estable ${withArticle('en', value)} entre ${from} y ${to}.`;
  },
  describeGrowth: ({ indicatorId, direction, value, period, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    return `${openSentence(grammar)} ${move.verb} un ${value} en ${period}, ${ranking}.`;
  },
  describeStandstill: (indicatorId, period) =>
    `${openSentence(GRAMMAR[indicatorId])} se mantuvo prácticamente estable en ${period}.`,
  describeEstimatedLevel: ({ indicatorId, value, period, estimatedPeriods }) => {
    const subject = openSentence(GRAMMAR[indicatorId]);
    const level = `${subject} fue ${withArticle('de', value)} en ${period}`;
    return `${level}, según una estimación de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedChange: ({ indicatorId, direction, from, to, estimatedPeriods }) => {
    const grammar = GRAMMAR[indicatorId];
    const { verb } = grammar.moves[direction];
    const change = `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}`;
    return `${change}, según estimaciones de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: ({ indicatorId, value, from, to, estimatedPeriods }) => {
    const subject = openSentence(GRAMMAR[indicatorId]);
    const steady = `${subject} se mantuvo estable ${withArticle('en', value)} entre ${from} y ${to}`;
    return `${steady}, según estimaciones de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeBreaks: (periods) => {
    const breaks = periods.length > 1 ? 'rupturas' : 'una ruptura';
    return `ILOSTAT señala ${breaks} en esta serie en ${LIST.format(periods)}, por lo que la variación podría no ser comparable.`;
  },

  legend: 'Leyenda',
  showDetails: 'Mostrar distribución y detalles',
  hideDetails: 'Ocultar detalles',
  loadingData: 'Cargando los datos del indicador…',
  dataFailed: 'No se pudieron cargar los datos del indicador.',
  mapFailed: 'No se pudo cargar el mapa. Recarga la página para volver a intentarlo.',
  tryAgain: 'Reintentar',
  describeBand: (countryCount, range) =>
    `${countryCount} ${countryCount === 1 ? 'país' : 'países'}: ${range}`,
  describeCoverage: (withData) => `${withData} países con datos. Elige una barra para leer su tramo.`,
  countEstimates: (estimateCount, withData) =>
    `Estimación: ${estimateCount} de los ${withData} países`,
  countNoData: (withoutData) => `Sin datos: ${withoutData} países y territorios`,
  describeSource: (source) => `Fuente: ${source}`,
  sources: {
    'world-bank': 'Banco Mundial',
    'ilo-modelled': 'estimaciones modeladas de la OIT',
    'ilostat-quarterly': 'ILOSTAT (OIT), datos trimestrales nacionales',
  },

  findIndicator: 'Buscar un indicador',
  searchPlaceholder: 'Buscar: desempleo, inflación, PIB…',
  searchResults: 'Indicadores',
  searchEmpty: 'Ningún indicador tiene ese nombre.',
  searchEnterHint: 'Enter elige el indicador resaltado',
  searchEscapeHint: 'Esc cierra',
  changeIndicator: 'Cambiar indicador',
  chooseLanguage: 'Idioma',

  describeMap: (indicatorName) => `Mapa del mundo coloreado por indicador: ${indicatorName}`,
  mapZoom: 'Zoom del mapa',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  showWorld: 'Mostrar el mundo entero',

  closeSheet: (country) => `Cerrar la ficha: ${country}`,
  noIndicatorData: 'Sin datos para este indicador',
  neighbours: 'Vecinos',
  otherIndicators: 'Otros indicadores',
  latestQuarter: 'último trimestre',
  onYearEarlier: (unit) => `${unit} en un año`.trim(),

  chartFrequency: 'Frecuencia del gráfico',
  annual: 'Anual',
  quarterly: 'Trimestral',
  quarterlyNote:
    'Datos trimestrales nacionales, sin ajuste estacional. Compara cada trimestre con el mismo trimestre del año anterior.',
  yearShownFor: (title) => `Año mostrado en el gráfico: ${title}`,
  quarterShownFor: (title) => `Trimestre mostrado en el gráfico: ${title}`,
  valueInPeriod: (value, period) => `${value} en ${period}`,
  peakInPeriod: (value, period) => `un máximo de ${value} en ${period}`,
  noDataFor: (name) => `${name}: sin datos`,
  noDataIn: (name, period) => `${name}: sin datos en ${period}`,
  withYearEarlier: (current, value) =>
    value === null
      ? `${current}, sin dato de un año antes`
      : `${current}, ${value} un año antes`,
  describeCountryChart: ({ title, country, from, to }) => `${title}, ${country}, de ${from} a ${to}.`,
  describeWorldChart: ({ title, country, from, to }) =>
    `${title}, ${country} y el mundo, de ${from} a ${to}.`,
};
