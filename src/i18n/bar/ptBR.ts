import type { PlaceId } from '../../indicators/places';
import type { BarWords, PlacePhrase } from '../phrases';
import { getPreposition } from '../portuguesePreposition';

const PLACES: Record<PlaceId, PlacePhrase> = {
  world: { preposition: 'no', name: 'Mundo' },
  g7: { preposition: 'no', name: 'G7' },
  g20: { preposition: 'no', name: 'G20' },
  eu: { preposition: 'na', name: 'União Europeia' },
  brics: { preposition: 'no', name: 'BRICS' },
  greatpowers: { preposition: 'nas', name: 'grandes potências' },
  middlepowers: { preposition: 'nas', name: 'potências médias' },
  emergingpowers: { preposition: 'nas', name: 'potências emergentes' },
  americas: { preposition: 'nas', name: 'Américas' },
  africa: { preposition: 'na', name: 'África' },
  asia: { preposition: 'na', name: 'Ásia' },
  europe: { preposition: 'na', name: 'Europa' },
  oceania: { preposition: 'na', name: 'Oceania' },
};

function countYears(years: number): string {
  return `${years} ${years === 1 ? 'ano' : 'anos'}`;
}

const NAMES_SHOWN = 3;
const LIST = new Intl.ListFormat('pt-BR');

export const BAR_PT_BR: BarWords = {
  view: 'Vista',
  views: { map: 'Mapa', ranking: 'Ranking', time: 'Evolução', summary: 'Resumo' },
  menu: 'Idioma e link',
  inCountry: (name) => ({ preposition: getPreposition(name), name }),
  inCountries: (names) => {
    const count = `${names.length} ${names.length === 1 ? 'país' : 'países'}`;
    const listed =
      names.length > NAMES_SHOWN ? `${names[0]} e mais ${names.length - 1}` : LIST.format(names);
    return { preposition: 'em', name: `${count}: ${listed}`, shortName: count };
  },
  inPeers: (country, peerCount) => {
    const count = `${peerCount + 1} países`;
    const peers = `${peerCount} ${peerCount === 1 ? 'comparável' : 'comparáveis'}`;
    return { preposition: 'em', name: `${count}: ${country} e ${peers}`, shortName: count };
  },
  inColours: ({ countries, count, names }) => ({
    preposition: 'em',
    name: names.length === 1 ? `${countries}: ${names[0]}` : `${countries}, ${names.length} cores`,
    shortName: `${count} ${count === 1 ? 'país' : 'países'}`,
  }),
  whereTabs: 'De onde escolher',
  places: 'Lugares',
  colours: 'Cores',
  placesTitle: 'Mundo, regiões e grupos',
  countriesTitle: 'Países que você escolhe',
  coloursTitle: 'Países de uma cor',
  coloursNote: 'O mesmo que clicar na cor da legenda. Você pode escolher mais de uma.',
  firstLines: (shown, total) => `Os primeiros ${shown} de ${total} países, na ordem do ranking.`,
  noColourCountries: 'Nenhum país aqui tem essa cor.',
  standing: (name, order, hasPeers) =>
    `${name}${hasPeers ? ' e países comparáveis' : ''} no ranking, ${
      {
        'lowest-level': 'do menor valor ao maior',
        'highest-level': 'do maior valor ao menor',
        'largest-fall': 'da maior queda à maior alta',
        'largest-rise': 'da maior alta à maior queda',
      }[order]
    }`,
  itsPlaces: (name) => `${name}, os seus grupos e o Mundo`,
  pressCountry: 'Clique em um país para ver a história dele.',
  countries: 'Países',
  countPicked: (count) => (count === 1 ? '1 de 10 escolhido' : `${count} de 10 escolhidos`),
  clearPicked: 'Limpar',
  pickedNote: 'Até dez. Shift + clique em um país, em qualquer vista, faz o mesmo.',
  notPicked: 'Não escolhido',
  seeOverTime: 'Ver a evolução deles',
  worldAnd: (name) => `Mundo e ${name}`,
  pickForLine: 'Escolha um país aqui e ele passa a ser o “onde”, com a sua linha neste gráfico.',
  quarterlyWorldNote:
    'Não há linha para o Mundo nem para um grupo: poucos países informam por trimestre. Escolha um país para ver os trimestres dele.',
  sentence: 'O que o app mostra',
  where: 'Onde',
  when: 'Quando',
  inPlace: (place) => PLACES[place],
  latestFigure: (period) => `mais recente, ${period}`,
  latestFigures: (from, to) => `mais recentes, ${from} a ${to}`,
  shortLatestFigures: 'mais recentes',
  figureIn: (period) => `em ${period}`,
  figuresFrom: (from, to) => `de ${from} a ${to}`,
  changeSince: (from) => `variação desde ${from}`,
  pastChange: (from, to) => `em ${to}, variação desde ${from}`,
  changeOver: (years) => `variação em cerca de ${countYears(years)}`,
  pastChangeOver: (years, to) => `em ${to}, variação em cerca de ${countYears(years)}`,
  latestQuarter: (period) => `último trimestre, ${period}`,
  changeOnYear: 'variação em um ano',
  statusOn: (year) => `em 31 de dezembro de ${year}`,
  latestStatus: (year) => `mais recente, 31 de dezembro de ${year}`,
  shortChange: (from) => `desde ${from}`,
  shortPastChange: (from, to) => `de ${from} a ${to}`,
  shortChangeOver: (years) => `em cerca de ${countYears(years)}`,
  shortChangeOnYear: 'em um ano',
  sinceHead: (period) => `Desde ${period}`,
  whichYear: 'Qual ano',
  whichQuarter: 'Qual trimestre',
  latestQuarters: (from, to) =>
    from === to ? `Mais recente, ${to}` : `Mais recentes, ${from} a ${to}`,
  quartersNote:
    'Os países publicam em momentos diferentes, então cada um mostra o seu último trimestre.',
  play: 'Reproduzir',
  whatToShow: 'O que mostrar',
  latest: 'Mais recente',
  latestFigureOnly: 'O valor mais recente',
  latestQuarterOnly: 'O último trimestre',
  latestStatusOnly: 'A situação mais recente',
  figureOfYear: (year) => `O valor de ${year}`,
  figureUpTo: (year) => `O valor mais recente até ${year}`,
  lawOnLastDay: (year) => `A lei em 31 de dezembro de ${year}`,
  span: (from, to) => `${from} a ${to}`,
  lastDay: (year) => `31 de dezembro de ${year}`,
  changeSinceYear: 'A variação desde…',
  changeOverYears: 'A variação em cerca de…',
  changeOnYearEarlier: 'A variação em um ano',
  notHere: 'não há',
  valueInPlace: (value, place) => `${value} ${PLACES[place].preposition} ${PLACES[place].name}`,
  countCountries: (count) => `${count} ${count === 1 ? 'país' : 'países'}`,
  startYears: 'Variação desde qual ano',
  spans: 'Variação em quantos anos',
  countYears,
  startYearsNote: 'Sempre 1, 3, 5 ou 10 anos antes do ano que você escolheu.',
  ownYearsNote: 'Cada país tem os seus dois anos, com mais ou menos essa distância.',
  shortSpansNote:
    'Os tracejados não podem ser escolhidos: em tão pouco tempo, muitos países quase não mudam.',
  latestOfEach: (from, to) => `Cada país mostra o seu valor mais recente, de ${from} a ${to}.`,
  yearlyPlacesNote:
    'O Mundo e os grupos só têm valores anuais: poucos países publicam por trimestre.',
  whyNoChange: 'Por que não há variação?',
  noChangeReasons: {
    status:
      'Uma lei tem uma situação, não um valor que sobe ou desce. Reproduza os anos para ver como ela se espalha. O Resumo lista as últimas mudanças.',
    surveys:
      'Os valores vêm de anos e pesquisas diferentes, ou quase nunca mudam. A variação poderia ser uma que não aconteceu.',
    'same-map':
      'A média que é descontada não muda, então este seria o mesmo mapa da variação da temperatura.',
  },
  whyNoFigure: 'Por que não há valor?',
  indexReason:
    'É um índice, 100 no mesmo ano em todos os países. Ele diz quanto os preços mudaram, nunca onde a moradia custa mais.',
  frequency: 'Dados',
  show: 'Mostrar',
  close: 'Fechar',
  closeYears: 'Fechar os anos e mostrar o mais recente',
};
