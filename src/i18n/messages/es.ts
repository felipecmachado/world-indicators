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
const GDP_PER_CAPITA: Grammar = { article: 'el', subject: 'PIB per cápita', moves: GROWTH };
const INFLATION: Grammar = { article: 'la', subject: 'inflación', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = {
  article: 'la',
  subject: 'esperanza de vida',
  moves: RISE_AND_FALL,
};
const GDP: Grammar = { article: 'el', subject: 'PIB', moves: GROWTH };
const POVERTY: Grammar = { article: 'la', subject: 'tasa de pobreza', moves: RISE_AND_FALL };
const INEQUALITY: Grammar = { article: 'el', subject: 'índice de Gini', moves: RISE_AND_FALL };
const HOMICIDE_RATE: Grammar = {
  article: 'la',
  subject: 'tasa de homicidios',
  moves: RISE_AND_FALL,
};
const FERTILITY: Grammar = { article: 'la', subject: 'tasa de fecundidad', moves: RISE_AND_FALL };
const MEDIAN_AGE: Grammar = { article: 'la', subject: 'edad mediana', moves: RISE_AND_FALL };

const GRAMMAR: Record<IndicatorId, Grammar> = {
  unemployment: UNEMPLOYMENT,
  'unemployment-quarterly': UNEMPLOYMENT,
  'gdp-per-capita': GDP_PER_CAPITA,
  'gdp-per-capita-growth': GDP_PER_CAPITA,
  'gdp-growth': GDP,
  inflation: INFLATION,
  'life-expectancy': LIFE_EXPECTANCY,
  poverty: POVERTY,
  inequality: INEQUALITY,
  'homicide-rate': HOMICIDE_RATE,
  fertility: FERTILITY,
  'median-age': MEDIAN_AGE,
};
const CHANGE_GRAMMAR: Record<IndicatorId, Grammar> = {
  ...GRAMMAR,
  'gdp-per-capita': { article: 'el', subject: 'PIB per cápita', moves: RISE_AND_FALL },
  'gdp-per-capita-growth': {
    article: 'el',
    subject: 'crecimiento del PIB per cápita',
    moves: RISE_AND_FALL,
  },
  'gdp-growth': { article: 'el', subject: 'crecimiento del PIB', moves: RISE_AND_FALL },
};

const LEVEL_WORDS: Record<RankEnd, Record<Article, string>> = {
  highest: { el: 'más alto', la: 'más alta' },
  lowest: { el: 'más bajo', la: 'más baja' },
};
const OPENING_ARTICLES: Record<Article, string> = { el: 'El', la: 'La' };
const INDEFINITE_ARTICLES: Record<Article, string> = { el: 'un', la: 'una' };
const ORDINAL_SIGNS: Record<Article, string> = { el: '.º', la: '.ª' };
const POSITIVE_PERCENT = /^\d.*%$/;
const VALUE_UNITS: Record<ValueStyle, string> = {
  percent: '',
  'percent-change': '',
  years: '',
  money: '',
  index: '',
  'per-100k': 'por cada 100.000 habitantes',
  births: 'hijos por mujer',
};
const CHANGE_UNITS: Record<ValueStyle, string> = {
  ...VALUE_UNITS,
  percent: 'puntos',
  years: 'años',
  index: 'puntos',
};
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
  getValueUnit: (style) => VALUE_UNITS[style],
  getChangeUnit: (style) => CHANGE_UNITS[style],
  populationScales: [
    { from: 1e9, divisor: 1e6, minDecimals: 0, maxDecimals: 0, unit: ' millones' },
    { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' millones' },
  ],

  indicators: {
    unemployment: {
      name: 'Desempleo',
      unit: '% de la fuerza de trabajo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa paro desocupación',
    },
    'unemployment-quarterly': {
      name: 'Desempleo trimestral',
      unit: '% de la fuerza de trabajo',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa último trimestre paro desocupación trimestral',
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
    'gdp-growth': {
      name: 'Crecimiento del PIB',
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
    'life-expectancy': {
      name: 'Esperanza de vida',
      unit: 'años al nacer',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'expectativa',
    },
    poverty: {
      name: 'Pobreza',
      unit: '% de personas con menos de US$\u00a03,00 al día (PPA de 2021)',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'pobres extrema',
    },
    inequality: {
      name: 'Desigualdad (índice de Gini)',
      unit: 'de 0, todos iguales, a 100',
      low: 'Más igualdad',
      high: 'Menos igualdad',
      keywords: 'ingreso renta',
    },
    'homicide-rate': {
      name: 'Tasa de homicidios',
      unit: 'homicidios por cada 100.000 habitantes',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'asesinatos crimen violencia',
    },
    fertility: {
      name: 'Fecundidad',
      unit: 'hijos por mujer',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'tasa fertilidad natalidad nacimientos',
    },
    'median-age': {
      name: 'Edad mediana',
      unit: 'años',
      low: 'Menor',
      high: 'Mayor',
      keywords: 'media envejecimiento jóvenes',
    },
  },
  categories: {
    labour: 'Trabajo',
    economy: 'Economía',
    health: 'Salud',
    society: 'Sociedad',
    population: 'Población',
  },
  changeUnits: {
    percent: 'puntos porcentuales',
    'percent-change': 'variación en %',
    money: 'US$ corrientes',
    years: 'años',
    index: 'puntos',
    'per-100k': 'homicidios por cada 100.000 habitantes',
    births: 'hijos por mujer',
  },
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
  describeChangeUnit: (from, to, unit) => `${from} → ${to}, ${unit}`,
  describeQuarterUnit: (from, to, unit) => `Último trimestre, de ${from} a ${to}, ${unit}`,
  describeLatestFigure: (from, to) => `último dato, ${from}–${to}`,

  inPeriod: (period) => `en ${period}`,
  sincePeriod: (period) => `desde ${period}`,
  betweenPeriods: (from, to) => `de ${from} a ${to}`,
  againstYearsEarlier: (years) => `frente a ${years} ${years === 1 ? 'año' : 'años'} antes`,
  estimatedCaption: (caption) => `${caption}, estimación de la OIT`,

  describeLevel: ({ indicatorId, value, period, end, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, LEVEL_WORDS[end][grammar.article]);
    return `${openSentence(grammar)} fue ${withArticle('de', value)} en ${period}, ${ranking}.`;
  },
  describeChange: ({ indicatorId, direction, amount, from, to, rank }) => {
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    const verb = amount === null ? move.verb : `${move.verb} un ${amount},`;
    return `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}, ${ranking}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }) => {
    const subject = openSentence(CHANGE_GRAMMAR[indicatorId]);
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
    const grammar = CHANGE_GRAMMAR[indicatorId];
    const { verb } = grammar.moves[direction];
    const change = `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}`;
    return `${change}, según estimaciones de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: ({ indicatorId, value, from, to, estimatedPeriods }) => {
    const subject = openSentence(CHANGE_GRAMMAR[indicatorId]);
    const steady = `${subject} se mantuvo estable ${withArticle('en', value)} entre ${from} y ${to}`;
    return `${steady}, según estimaciones de la OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeBreaks: (periods) => {
    const breaks = periods.length > 1 ? 'rupturas' : 'una ruptura';
    return `ILOSTAT señala ${breaks} en esta serie en ${LIST.format(periods)}, por lo que la variación podría no ser comparable.`;
  },

  timeline: 'Línea de tiempo',
  showTimeline: 'Recorrer los años',
  noTimeline: 'No disponible en datos trimestrales',
  yearShown: 'Año mostrado en el mapa',
  playYears: 'Reproducir los años',
  pauseYears: 'Pausar',
  latestYear: 'Más reciente',

  legend: 'Leyenda',
  collapseLegend: 'Contraer leyenda',
  showLegend: 'Mostrar leyenda',
  chooseMode: 'Qué muestra el mapa',
  modes: { level: 'Nivel', change: 'Variación' },
  chooseWindow: 'Variación en cuántos años',
  windowBefore: 'En',
  windowAfter: 'años',
  falling: 'A la baja',
  rising: 'Al alza',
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
    'un-population': 'World Population Prospects 2024 de la ONU, vía Our World in Data',
  },

  findIndicator: 'Buscar un indicador',
  searchPlaceholder: 'Buscar: desempleo, inflación, PIB…',
  searchResults: 'Indicadores',
  searchEmpty: 'Ningún indicador tiene ese nombre.',
  searchEnterHint: 'Enter elige el indicador resaltado',
  searchEscapeHint: 'Esc cierra',
  changeIndicator: 'Cambiar indicador',
  chooseLanguage: 'Idioma',
  copyLink: 'Copiar enlace',
  toThisView: 'A esta vista',
  copyLinkTo: (names) => `Copiar enlace: ${names}`,
  linkCopied: (names) => `Enlace copiado: ${names}`,
  copyByHand: 'Copia este enlace',
  closeLink: 'Cerrar el enlace',

  tools: 'Herramientas',

  ledger: 'Ranking',
  showLedger: 'Países en orden',
  closeLedger: 'Cerrar el ranking',
  chooseRegion: 'Región',
  allRegions: 'Todas las regiones',
  findCountry: 'Buscar un país',
  noCountryFound: 'Ningún país de esta tabla tiene ese nombre.',
  rankFrom: { lowest: 'Posición, desde el menor', highest: 'Posición, desde el mayor' },
  country: 'País',
  region: 'Región',
  year: 'Año',
  quarter: 'Trimestre',
  from: 'De',
  to: 'A',
  changeIn: (unit) => (unit === '' ? 'Variación' : `Variación, ${unit}`),
  sinceYear: (year) => `Desde ${year}`,
  figures: 'Datos',
  survey: 'Encuesta',
  unrankedEstimates: 'Estimaciones de la OIT, sin posición',

  compare: 'Comparar',
  compareCountries: 'Comparar países',
  showComparison: 'Lado a lado',
  closeComparison: 'Cerrar la comparación',
  compareCountry: (country) => `Comparar con otros países: ${country}`,
  addCountry: 'Añadir país',
  removeCountry: (country) => `Quitar: ${country}`,
  countryLimit: 'Hasta cuatro países',
  comparisonHint: 'Haz clic en países del mapa o añade uno aquí.',
  comparedFigures: 'Datos lado a lado',
  changeBetween: (periods, unit) =>
    unit === '' ? `Variación, ${periods}` : `Variación, ${periods}, ${unit}`,
  changeOverYears: (years, unit) =>
    `Variación en ${years} ${years === 1 ? 'año' : 'años'}${unit === '' ? '' : `, ${unit}`}`,
  changeOnYearEarlier: (unit) => `Variación en un año${unit === '' ? '' : `, ${unit}`}`,

  describeMap: (indicatorName) => `Mapa del mundo coloreado por indicador: ${indicatorName}`,
  mapZoom: 'Zoom del mapa',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  showWorld: 'Mostrar el mundo entero',

  closeSheet: (country) => `Cerrar la ficha: ${country}`,
  noIndicatorData: 'Sin datos para este indicador',
  noPeriodData: 'Sin datos para este periodo',
  noChangeData: 'Datos insuficientes para mostrar la variación',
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
