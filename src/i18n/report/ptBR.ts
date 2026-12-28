import type { PlaceId } from '../../indicators/places';
import type { ReportWords } from '../phrases';
import { countYearsPtBR } from '../places/ptBR';

export const OF_PLACES_PT_BR: Record<PlaceId, string> = {
  world: 'do mundo',
  g7: 'do G7',
  g20: 'do G20',
  eu: 'da UE',
  brics: 'do BRICS',
  greatpowers: 'das grandes potências',
  middlepowers: 'das potências médias',
  emergingpowers: 'das potências emergentes',
  americas: 'das Américas',
  africa: 'da África',
  asia: 'da Ásia',
  europe: 'da Europa',
  oceania: 'da Oceania',
};

export const REPORT_PT_BR: ReportWords = {
  title: 'Relatório mundial',
  menuHint: 'Um indicador no mundo, nos grupos e em cada país',
  allGroups: 'Todos os grupos',
  viewHints: {
    indicator: 'Um indicador, em todo lugar',
    place: 'Todos os indicadores de um lugar',
    groups: 'Todos os indicadores, todos os grupos',
  },
  show: 'Mostrar',
  theme: 'Tema',
  indicator: 'Indicador',
  map: 'Mapa',
  openPlace: (place) => `Todos os indicadores ${OF_PLACES_PT_BR[place]}`,
  openOnMap: (indicator) => `${indicator}: abrir no mapa`,
  figureNow: (placeName) => `${placeName} hoje`,
  changeOver: (years) => `Variação em ${countYearsPtBR(years)}`,
  countries: 'Países melhorando · quase iguais · piorando, ou subindo · quase iguais · caindo, ou por situação ou nível',
  loading: (ready, total) => `Carregando ${ready} de ${total} indicadores`,
  describeGaps: ({ missing, atZero, belowFloor, notOffered, notAveraged, years }) =>
    [
      missing > 0 && `${missing} sem dados suficientes`,
      atZero > 0 && `${atZero} em zero nos dois anos`,
      belowFloor > 0 && `${belowFloor} abaixo do nível que a fonte publica`,
      notOffered > 0 && `${notOffered} sem variação a avaliar em ${countYearsPtBR(years)}`,
      notAveraged > 0 && `${notAveraged} sem média`,
    ]
      .filter((count) => count !== false)
      .join(' · '),
  describeSquare: (indicator, verdict) => `${indicator}: ${verdict.toLowerCase()}`,
  shareByYear: (total) =>
    total === 1
      ? 'Parcela que melhora, do único indicador com um lado melhor, por ano'
      : `Parcela que melhora entre os ${total} com um lado melhor, por ano`,
  now: 'hoje',
  describeYear: ({ year, share, better, total, steady, worse }) =>
    `${year ?? 'Hoje'}: ${share}%, ${better} de ${total} melhorando, ${steady} ${steady === 1 ? 'quase igual' : 'quase iguais'}, ${worse} piorando`,
  tooFewToJudge: (year) => `${year}: poucos indicadores para avaliar`,
  describeShares: ({ from, first, last }) =>
    from === null
      ? `Parcela que melhora: ${last}% hoje.`
      : `Parcela que melhora: ${first}% em ${from}, ${last}% hoje.`,
  noGoodDirection: (count) =>
    count === 1
      ? 'O único indicador aqui não tem um lado melhor, por isso nenhum ano tem uma parcela que melhora e não há linha a traçar.'
      : `Nenhum destes ${count} tem um lado melhor, por isso nenhum ano tem uma parcela que melhora e não há linha a traçar.`,
  noneJudged: (count) =>
    count === 1
      ? 'O único indicador aqui não pode ser avaliado hoje, por isso não há parcela que melhora nem linha a traçar.'
      : `Nenhum destes ${count} pode ser avaliado hoje, por isso não há parcela que melhora nem linha a traçar.`,
  clickRow: 'Clique em uma linha para abrir o mapa nesse indicador.',
  clickCell:
    'Clique em uma célula para abrir o mapa nesse indicador e lugar, e no nome de um lugar para abrir o relatório dele.',
  computedWorld:
    '† A fonte não publica um valor mundial. O app o calcula com os números dos países.',
  computedGroups: 'O app calcula os números dos grupos com os números dos seus países.',
  quarterlyLeftOut:
    'O desemprego trimestral fica de fora: menos países o publicam, e ele só tem variação de um ano.',
  better: 'Melhor',
  worse: 'Pior',
  moved: 'Mudou, sem um lado melhor',
  notEnoughData: 'Dados insuficientes',
  noChange: 'Sem variação a avaliar',
  figuresNote: (years) => `Números: variação em ${countYearsPtBR(years)}, na unidade ao lado do nome`,
  underNames: 'Abaixo de cada nome: indicadores que melhoram, mesmo que mais devagar, e que pioram',
  notAveraged: 'sem média',
  windowNotOffered: (years) => `sem variação em ${countYearsPtBR(years)}`,
  describeCell: ({ indicator, place, figure, period, change, basePeriod, verdict }) =>
    `${indicator}, ${place}: ${figure} em ${period}, ${change} desde ${basePeriod}, ${verdict.toLowerCase()}`,
  place: 'Lugar',
  nowIn: (period) => (period === null ? 'Hoje' : `Hoje, ${period}`),
  changeSince: (period) => `Variação desde ${period}`,
  countriesJudged: 'Países melhorando · quase iguais · piorando',
  countriesMoved: 'Países subindo · quase iguais · caindo',
  countriesByLevel: 'Países por nível, do mais baixo ao mais alto',
  describeSquares: ({ estimates, belowFloor, floor, noOutput, missing }) =>
    [
      'Um quadrado por país',
      estimates > 0 && (estimates === 1 ? '1 é uma estimativa' : `${estimates} são estimativas`),
      belowFloor > 0 && `${belowFloor} abaixo de ${floor} nos dois anos, em tom claro`,
      noOutput > 0 && `mais ${noOutput} em zero nos dois anos`,
      missing > 0 && `mais ${missing} sem dados`,
    ]
      .filter((part) => part !== false)
      .join(' · '),
  describeCountry: (country, change, verdict) => `${country}: ${change}, ${verdict.toLowerCase()}`,
  chooseLines: 'Grupos no gráfico',
  noLines: 'Nenhum',
  lineTitles: {
    regions: 'Mundo e regiões',
    blocs: 'Mundo e blocos',
    powers: 'Mundo e potências',
    none: 'Mundo',
  },
  noDataForLines: (places) => `Dados insuficientes: ${places}`,
  noStartForLines: (places) => `Nada em 2000 com que comparar: ${places}`,
  noAverageLine:
    'Sem linha: sem uma média, não há um valor do mundo a acompanhar. Os quadrados e a tabela ainda contam os países.',
  noChangeLine:
    'Sem linha: os países que informam e as suas pesquisas mudam de um ano para outro, e uma linha poderia mostrar uma variação que não houve.',
  movers: {
    better: 'Os que mais melhoraram',
    worse: 'Os que mais pioraram',
    rose: 'Os que mais subiram',
    fell: 'Os que mais caíram',
  },
  levelEnds: { highest: 'Mais altos', lowest: 'Mais baixos' },
  countTied: (count) => `${count} países`,
  changeIn: (unit) => (unit === '' ? 'Variação' : `Variação, ${unit}`),
  allInLedger: 'Todos os países no ranking',
};
