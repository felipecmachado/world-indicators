import type { IndicatorId, ValueStyle } from '../../indicators/types';
import type { ChangeEndPhrase, Direction, RankEnd, RankPhrase } from '../phrases';
import type { Messages } from './en';

type Article = 'o' | 'a';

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
  rise: { verb: 'subiu', noun: 'alta', article: 'a' },
  fall: { verb: 'caiu', noun: 'queda', article: 'a' },
};
const GROWTH: Record<Direction, MoveWords> = {
  rise: { verb: 'cresceu', noun: 'crescimento', article: 'o' },
  fall: { verb: 'encolheu', noun: 'retração', article: 'a' },
};
const UNEMPLOYMENT: Grammar = { article: 'o', subject: 'desemprego', moves: RISE_AND_FALL };
const GDP: Grammar = { article: 'o', subject: 'PIB per capita', moves: GROWTH };
const INFLATION: Grammar = { article: 'a', subject: 'inflação', moves: RISE_AND_FALL };
const LIFE_EXPECTANCY: Grammar = {
  article: 'a',
  subject: 'expectativa de vida',
  moves: { ...RISE_AND_FALL, rise: { verb: 'aumentou', noun: 'aumento', article: 'o' } },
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
  highest: { o: 'mais alto', a: 'mais alta' },
  lowest: { o: 'mais baixo', a: 'mais baixa' },
};
const ORDINAL_SIGNS: Record<Article, string> = { o: 'º', a: 'ª' };
const SINGULAR_UNITS: Record<ValueStyle, string> = { percent: 'ponto', years: 'ano', money: '' };
const PLURAL_UNITS: Record<ValueStyle, string> = { percent: 'pontos', years: 'anos', money: '' };
const FIRST_PLURAL = 1.95;
const LIST = new Intl.ListFormat('pt-BR');

function openSentence({ article, subject }: Grammar): string {
  return `${article.toUpperCase()} ${subject}`;
}

function describePlace(position: number, article: Article): string {
  return position === 1 ? article : `${article} ${position}${ORDINAL_SIGNS[article]}`;
}

function describeRivals({ isSurveyOnly }: RankPhrase): string {
  return isSurveyOnly ? 'países com dados de pesquisas' : 'países';
}

function describeTie({ tiedWith }: RankPhrase): string {
  if (tiedWith === 0) return '';
  return tiedWith === 1 ? ', em empate com outro país' : `, em empate com outros ${tiedWith}`;
}

function describeRank(rank: RankPhrase, article: Article, superlative: string): string {
  const place = `${describePlace(rank.position, article)} ${superlative}`;
  return `${place} entre ${rank.total} ${describeRivals(rank)}${describeTie(rank)}`;
}

function describeMoveRank(rank: RankPhrase, { noun, article }: MoveWords): string {
  return rank.isBehindMost
    ? `${noun} menor que ${article} de ${rank.position - 1} dos ${rank.total} ${describeRivals(rank)}`
    : describeRank(rank, article, `maior ${noun}`);
}

function describeEnd({ value, period }: ChangeEndPhrase): string {
  return period === null ? value : `${value} em ${period}`;
}

function describeEnds(from: ChangeEndPhrase, to: ChangeEndPhrase): string {
  return `de ${describeEnd(from)} para ${describeEnd(to)}`;
}

function describeGap(estimatedPeriods: readonly string[]): string {
  const periods = estimatedPeriods.length > 1 ? 'esses anos' : estimatedPeriods[0];
  return `Não há dados de pesquisas nacionais para ${periods}.`;
}

export const ptBR: Messages = {
  language: 'pt-BR',
  locale: 'pt-BR',
  brand: 'Indicadores Mundiais',
  quarterLetter: 'T',
  units: { currency: 'US$\u00a0', percent: '%', thousand: '\u00a0mil', years: ' anos' },
  getChangeUnit: (style, value) =>
    value !== null && Math.abs(value) < FIRST_PLURAL ? SINGULAR_UNITS[style] : PLURAL_UNITS[style],
  populationScales: [
    { from: 1.995e9, divisor: 1e9, minDecimals: 1, maxDecimals: 2, unit: ' bilhões' },
    { from: 1e9, divisor: 1e9, minDecimals: 1, maxDecimals: 2, unit: ' bilhão' },
    { from: 1.95e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhões' },
    { from: 1e6, divisor: 1e6, minDecimals: 1, maxDecimals: 1, unit: ' milhão' },
  ],

  indicators: {
    'unemployment-rate': {
      name: 'Taxa de desemprego',
      unit: '% da força de trabalho',
      low: 'Menor',
      high: 'Maior',
      keywords: 'desocupação',
    },
    'unemployment-trend': {
      name: 'Tendência do desemprego',
      unit: 'pontos percentuais',
      low: 'Em queda',
      high: 'Em alta',
      keywords: 'desocupação',
    },
    'unemployment-latest-quarter': {
      name: 'Taxa de desemprego, último trimestre',
      unit: '% da força de trabalho',
      low: 'Menor',
      high: 'Maior',
      keywords: 'desocupação trimestral',
    },
    'unemployment-quarter-change': {
      name: 'Desemprego, variação em um ano',
      unit: 'pontos percentuais',
      low: 'Em queda',
      high: 'Em alta',
      keywords: 'desocupação tendência trimestral trimestre',
    },
    'gdp-per-capita': {
      name: 'PIB per capita',
      unit: 'US$ correntes',
      low: 'Menor',
      high: 'Maior',
      keywords: 'produto interno bruto renda',
    },
    'gdp-per-capita-growth': {
      name: 'Crescimento do PIB per capita',
      unit: 'variação anual em %',
      low: 'Em retração',
      high: 'Em crescimento',
      keywords: 'produto interno bruto',
    },
    inflation: {
      name: 'Inflação',
      unit: 'preços ao consumidor, % ao ano',
      low: 'Menor',
      high: 'Maior',
      keywords: '',
    },
    'inflation-trend': {
      name: 'Tendência da inflação',
      unit: 'pontos percentuais',
      low: 'Em queda',
      high: 'Em alta',
      keywords: '',
    },
    'life-expectancy': {
      name: 'Expectativa de vida',
      unit: 'anos ao nascer',
      low: 'Menor',
      high: 'Maior',
      keywords: 'esperança',
    },
    'life-expectancy-trend': {
      name: 'Tendência da expectativa de vida',
      unit: 'anos',
      low: 'Em queda',
      high: 'Em alta',
      keywords: 'esperança',
    },
  },
  categories: { labour: 'Trabalho', economy: 'Economia', health: 'Saúde' },
  population: 'População',
  continents: {
    Africa: 'África',
    Asia: 'Ásia',
    Europe: 'Europa',
    'North America': 'América do Norte',
    'South America': 'América do Sul',
    Oceania: 'Oceania',
    'Seven seas (open ocean)': 'Sete mares',
  },

  noData: 'Sem dados',
  world: 'Mundo',
  estimate: 'Estimativa',
  markEstimate: (value) => `${value} est.`,

  describeRange: (from, to) => {
    if (from !== null && to !== null) return `${from} a ${to}`;
    if (to !== null) return `abaixo de ${to}`;
    return from === null ? 'qualquer valor' : `${from} ou mais`;
  },
  describeChangeUnit: (from, to, unit) => `Variação ${from} → ${to}, ${unit}`,
  describeQuarterUnit: (from, to, unit) => `Último trimestre, de ${from} a ${to}, ${unit}`,

  inPeriod: (period) => `em ${period}`,
  sincePeriod: (period) => `desde ${period}`,
  estimatedCaption: (caption) => `${caption}, estimativa da OIT`,

  describeLevel: ({ indicatorId, value, period, end, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const ranking = describeRank(rank, grammar.article, LEVEL_WORDS[end][grammar.article]);
    return `${openSentence(grammar)} foi de ${value} em ${period}, ${ranking}.`;
  },
  describeChange: ({ indicatorId, direction, from, to, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    return `${openSentence(grammar)} ${move.verb} ${describeEnds(from, to)}, ${ranking}.`;
  },
  describeSteady: ({ indicatorId, value, from, to }) =>
    `${openSentence(GRAMMAR[indicatorId])} ficou estável em ${value} entre ${from} e ${to}.`,
  describeGrowth: ({ indicatorId, direction, value, period, rank }) => {
    const grammar = GRAMMAR[indicatorId];
    const move = grammar.moves[direction];
    const ranking = describeMoveRank(rank, move);
    return `${openSentence(grammar)} ${move.verb} ${value} em ${period}, ${ranking}.`;
  },
  describeStandstill: (indicatorId, period) =>
    `${openSentence(GRAMMAR[indicatorId])} ficou praticamente estável em ${period}.`,
  describeEstimatedLevel: ({ indicatorId, value, period, estimatedPeriods }) => {
    const level = `${openSentence(GRAMMAR[indicatorId])} foi de ${value} em ${period}`;
    return `${level}, segundo estimativa da OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedChange: ({ indicatorId, direction, from, to, estimatedPeriods }) => {
    const grammar = GRAMMAR[indicatorId];
    const { verb } = grammar.moves[direction];
    const change = `${openSentence(grammar)} ${verb} ${describeEnds(from, to)}`;
    return `${change}, segundo estimativas da OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeEstimatedSteady: ({ indicatorId, value, from, to, estimatedPeriods }) => {
    const steady = `${openSentence(GRAMMAR[indicatorId])} ficou estável em ${value} entre ${from} e ${to}`;
    return `${steady}, segundo estimativas da OIT. ${describeGap(estimatedPeriods)}`;
  },
  describeBreaks: (periods) => {
    const breaks = periods.length > 1 ? 'quebras' : 'uma quebra';
    return `O ILOSTAT registra ${breaks} nesta série em ${LIST.format(periods)}; por isso, a variação pode não ser comparável.`;
  },

  legend: 'Legenda',
  showDetails: 'Mostrar distribuição e detalhes',
  hideDetails: 'Ocultar detalhes',
  loadingData: 'Carregando os dados do indicador…',
  dataFailed: 'Não foi possível carregar os dados do indicador.',
  mapFailed: 'Não foi possível carregar o mapa. Recarregue a página para tentar de novo.',
  tryAgain: 'Tentar de novo',
  describeBand: (countryCount, range) =>
    `${countryCount} ${countryCount === 1 ? 'país' : 'países'}: ${range}`,
  describeCoverage: (withData) => `${withData} países com dados. Escolha uma barra para ler a faixa.`,
  countEstimates: (estimateCount, withData) => `Estimativa: ${estimateCount} dos ${withData} países`,
  countNoData: (withoutData) => `Sem dados: ${withoutData} países e territórios`,
  describeSource: (source) => `Fonte: ${source}`,
  sources: {
    'world-bank': 'Banco Mundial',
    'ilo-modelled': 'estimativas modeladas da OIT',
    'ilostat-quarterly': 'ILOSTAT (OIT), dados trimestrais nacionais',
  },

  findIndicator: 'Buscar um indicador',
  searchPlaceholder: 'Buscar: desemprego, inflação, PIB…',
  searchResults: 'Indicadores',
  searchEmpty: 'Nenhum indicador tem esse nome.',
  searchEnterHint: 'Enter escolhe o indicador destacado',
  searchEscapeHint: 'Esc fecha',
  changeIndicator: 'Trocar indicador',
  chooseLanguage: 'Idioma',

  describeMap: (indicatorName) => `Mapa-múndi colorido por indicador: ${indicatorName}`,
  mapZoom: 'Zoom do mapa',
  zoomIn: 'Aproximar',
  zoomOut: 'Afastar',
  showWorld: 'Mostrar o mundo inteiro',

  closeSheet: (country) => `Fechar a ficha: ${country}`,
  noIndicatorData: 'Sem dados para este indicador',
  neighbours: 'Vizinhos',
  otherIndicators: 'Outros indicadores',
  latestQuarter: 'último trimestre',
  onYearEarlier: (unit) => `${unit} em um ano`.trim(),

  chartFrequency: 'Frequência do gráfico',
  annual: 'Anual',
  quarterly: 'Trimestral',
  quarterlyNote:
    'Dados trimestrais nacionais, sem ajuste sazonal. Compare cada trimestre com o mesmo trimestre do ano anterior.',
  yearShownFor: (title) => `Ano exibido no gráfico: ${title}`,
  quarterShownFor: (title) => `Trimestre exibido no gráfico: ${title}`,
  valueInPeriod: (value, period) => `${value} em ${period}`,
  peakInPeriod: (value, period) => `pico de ${value} em ${period}`,
  noDataFor: (name) => `${name}: sem dados`,
  noDataIn: (name, period) => `${name}: sem dados em ${period}`,
  withYearEarlier: (current, value) =>
    value === null ? `${current}, sem dado de um ano antes` : `${current}, ${value} um ano antes`,
  describeCountryChart: ({ title, country, from, to }) => `${title}, ${country}, de ${from} a ${to}.`,
  describeWorldChart: ({ title, country, from, to }) =>
    `${title}, ${country} e mundo, de ${from} a ${to}.`,
};
