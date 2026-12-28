import type { CoveragePhrase, PlaceWords } from '../phrases';

const NUMBERS: readonly string[] = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
];

export function nameNumberPtBR(value: number): string {
  return NUMBERS[value] ?? `${value}`;
}

export function countYearsPtBR(years: number): string {
  return `${nameNumberPtBR(years)} ${years === 1 ? 'ano' : 'anos'}`;
}

function describeEstimates(estimates: number): string {
  return estimates === 0 ? '' : ` (${estimates} com dados estimados)`;
}

function describeMembers({ count, of, share, estimates, hasMembers }: CoveragePhrase): string {
  const members = `${count} de ${of} ${hasMembers ? 'membros' : 'países'}${describeEstimates(estimates)}`;
  return `${members}, ${share} da população do grupo`;
}

const TEMPERATURE_NOT_AVERAGED =
  'Sem média. Uma média ponderada pela população não seria a temperatura do conjunto.';

export const PLACES_PT_BR: PlaceWords = {
  names: {
    world: 'Mundo',
    g7: 'G7',
    g20: 'G20',
    eu: 'UE',
    brics: 'BRICS',
    greatpowers: 'Grandes potências',
    middlepowers: 'Potências médias',
    emergingpowers: 'Potências emergentes',
    americas: 'Américas',
    africa: 'África',
    asia: 'Ásia',
    europe: 'Europa',
    oceania: 'Oceania',
  },
  filterCountries: 'Filtrar países',
  clearFilter: 'Limpar o filtro',
  choosePlace: 'Filtrar países por grupo',
  everyone: 'Todos',
  blocs: 'Blocos',
  powers: 'Potências',
  regions: 'Regiões',
  verdict: 'Veredito',
  verdicts: {
    improving: 'Melhorando',
    slowing: 'Melhor, mas mais devagar',
    steady: 'Quase igual',
    worsening: 'Piorando',
    rising: 'Subindo',
    falling: 'Caindo',
  },
  noVerdict: 'Sem veredito',
  group: 'Grupo',
  groups: 'Grupos',
  members: 'Membros',
  countries: 'Países',
  latest: 'Último',
  groupOf: (count) => `Grupo de ${count} países`,
  countTerritories: (count) => `${count} países e territórios`,
  insideLabels: {
    g7: 'Membro do G7',
    g20: 'Membro do G20',
    eu: 'Membro da UE',
    brics: 'Membro do BRICS',
    greatpowers: 'Grande potência',
    middlepowers: 'Potência média',
    emergingpowers: 'Potência emergente',
    americas: 'Nas Américas',
    africa: 'Na África',
    asia: 'Na Ásia',
    europe: 'Na Europa',
    oceania: 'Na Oceania',
  },
  outsideBloc: 'Fora do grupo',
  outsidePowers: {
    greatpowers: 'Não é grande potência',
    middlepowers: 'Não é potência média',
    emergingpowers: 'Não é potência emergente',
  },
  outsideRegion: 'Fora da região',
  onlyLabels: {
    g7: 'Só membros do G7',
    g20: 'Só membros do G20',
    eu: 'Só membros da UE',
    brics: 'Só membros do BRICS',
    greatpowers: 'Só grandes potências',
    middlepowers: 'Só potências médias',
    emergingpowers: 'Só potências emergentes',
    americas: 'Só as Américas',
    africa: 'Só a África',
    asia: 'Só a Ásia',
    europe: 'Só a Europa',
    oceania: 'Só a Oceania',
  },
  showAllCountries: 'Mostrar todos os países',
  openMembersInLedger: (count) => `Abrir estes ${count} no ranking`,
  openAllInLedger: 'Abrir todos os países no ranking',
  backTo: (name) => `Voltar: ${name}`,
  countBlocMembers: (count) => `Os ${count} membros`,
  countPowers: (count) => `Os ${count} países`,
  countRegionMembers: (count) => `Os ${count} países e territórios`,
  counts: {
    improving: (count, slowing) =>
      slowing === 0
        ? `${count} melhorando`
        : `${count} melhorando, ${slowing} deles mais devagar`,
    steady: (count) => `${count} ${count === 1 ? 'quase igual' : 'quase iguais'}`,
    worsening: (count) => `${count} piorando`,
    rising: (count) => `${count} subindo`,
    falling: (count) => `${count} caindo`,
    estimates: (count) => `${count} deles com dados estimados`,
    belowFloor: (count, floor) => `${count} abaixo de ${floor} nos dois anos`,
    noOutput: (count) => `${count} em zero`,
    missing: (count) => `${count} sem dados`,
  },
  estimatedCaption: (caption) => `${caption}, com dados em sua maioria estimados`,
  overYears: (years) => `em ${countYearsPtBR(years)}`,
  notAveraged: {
    inequality:
      'Sem média. O índice de Gini descreve como a renda se distribui dentro de um país, e a média de vários não seria a desigualdade do conjunto.',
    temperature: TEMPERATURE_NOT_AVERAGED,
    'temperature-against-average': TEMPERATURE_NOT_AVERAGED,
    'real-house-prices':
      'Sem média. Um índice só acompanha cada país a partir do seu próprio ponto de partida: a média de vários não seria o preço da moradia no grupo.',
    'house-prices-to-income':
      'Sem média. Um índice só acompanha cada país a partir do seu próprio ponto de partida: a média de vários não diria como os imóveis se comparam com a renda no grupo.',
    'electric-car-sales':
      'Sem média. O número é uma parcela dos carros vendidos: os países teriam de pesar pelas vendas, não pela população.',
  },
  notEnoughData: (share, needed) =>
    `Dados insuficientes. Os países com dados somam ${share} da população, e são precisos ${needed} para falar por todos.`,
  notEnoughForChange: (needed) =>
    `Dados insuficientes para mostrar a variação. São precisos países com ${needed} da população, cada um com dados nos dois anos.`,
  noRecentFigure: (period) =>
    `Sem dado recente. O último ano com dados suficientes é ${period}, antigo demais para contar.`,
  windowNotOffered: 'Este indicador não tem variação a avaliar neste período.',
  noChange: 'Este indicador mostra só os dados mais recentes, sem variação no tempo.',
  noOutput: 'O total foi zero nos dois anos.',
  average: (coverage) => `Média ponderada pela população: ${describeMembers(coverage)}.`,
  sum: (coverage) => `Soma de ${describeMembers(coverage)}.`,
  density: (coverage) => `População dividida pela área terrestre: ${describeMembers(coverage)}.`,
  worldFromSource: 'O valor mundial é o que a fonte publica.',
  worldEstimates: (count, of) =>
    `Dos ${of} países e territórios com dados, ${count} ${count === 1 ? 'tem' : 'têm'} uma estimativa.`,
  worldComputed: ({ count, of, share, estimates }) =>
    `A fonte não publica um valor mundial. Ele é calculado aqui com ${count} de ${of} países e territórios${describeEstimates(estimates)}, ${share} da população mundial, cada um com o peso da sua população.`,
  'status-share': (coverage) =>
    `Pessoas que vivem onde a situação é “Legal”, como parcela das pessoas de ${describeMembers(coverage)}. Um país onde é legal só em partes não acrescenta nada.`,
  worldStatusShare: ({ count, of, share }) =>
    `A fonte não publica um valor mundial. O app divide as pessoas que vivem onde a situação é “Legal” pelas pessoas de ${count} dos ${of} países e territórios com número de habitantes, ${share} da população mundial. Um país onde é legal só em partes não acrescenta nada.`,
  todaysMembers: 'Os membros de hoje contam em todos os anos.',
  sameCountries: 'Os mesmos países contam em todos os anos.',
  powerOrigins: {
    greatpowers:
      'Lista do próprio aplicativo, pois não existe uma oficial: os cinco membros permanentes do Conselho de Segurança da ONU, a Alemanha e o Japão.',
    middlepowers:
      'Lista do próprio aplicativo, pois não existe uma oficial: os membros do G20 que não são grandes potências aqui, e a Espanha, convidada permanente do G20.',
    emergingpowers:
      'Lista do próprio aplicativo, pois não existe uma oficial: os membros do G20 que o FMI classifica como economias emergentes.',
  },
  latestWithin: (years) => `Cada país entra com seu último dado em ${countYearsPtBR(years)}.`,
  yearlyFigures: 'Dados anuais, porque os trimestrais não permitem uma média.',
  describeChart: (title, from, to) => `${title}, de ${from} a ${to}.`,
};
