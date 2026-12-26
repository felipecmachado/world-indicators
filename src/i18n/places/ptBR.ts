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

function describeMembers({ count, of, share }: CoveragePhrase): string {
  return `${count} de ${of} membros, ${share} da população do grupo`;
}

export const PLACES_PT_BR: PlaceWords = {
  names: {
    world: 'Mundo',
    g7: 'G7',
    g20: 'G20',
    eu: 'UE',
    brics: 'BRICS',
    americas: 'Américas',
    africa: 'África',
    asia: 'Ásia',
    europe: 'Europa',
    oceania: 'Oceania',
  },
  changePlace: 'Trocar lugar',
  choosePlace: 'Escolher um lugar',
  everyone: 'Todos',
  blocs: 'Blocos',
  regions: 'Regiões',
  verdict: 'Veredito',
  verdicts: {
    improving: 'Melhorando',
    slowing: 'Desacelerando',
    steady: 'Estável',
    worsening: 'Piorando',
    rising: 'Subindo',
    falling: 'Caindo',
  },
  noVerdict: 'Sem veredito',
  group: 'Grupo',
  groups: 'Grupos',
  members: 'Membros',
  latest: 'Último',
  groupOf: (count) => `Grupo de ${count} países`,
  countTerritories: (count) => `${count} países e territórios`,
  insideLabels: {
    g7: 'Membro do G7',
    g20: 'Membro do G20',
    eu: 'Membro da UE',
    brics: 'Membro do BRICS',
    americas: 'Nas Américas',
    africa: 'Na África',
    asia: 'Na Ásia',
    europe: 'Na Europa',
    oceania: 'Na Oceania',
  },
  outsideBloc: 'Fora do grupo',
  outsideRegion: 'Fora da região',
  onlyLabels: {
    g7: 'Só membros do G7',
    g20: 'Só membros do G20',
    eu: 'Só membros da UE',
    brics: 'Só membros do BRICS',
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
  countRegionMembers: (count) => `Os ${count} países e territórios`,
  counts: {
    improving: (count, slowing) =>
      slowing === 0
        ? `${count} melhorando`
        : `${count} melhorando, ${slowing} deles desacelerando`,
    steady: (count) => `${count} ${count === 1 ? 'estável' : 'estáveis'}`,
    worsening: (count) => `${count} piorando`,
    rising: (count) => `${count} subindo`,
    falling: (count) => `${count} caindo`,
    noOutput: (count) => `${count} em zero`,
    missing: (count) => `${count} sem dados`,
  },
  overYears: (years) => `em ${countYearsPtBR(years)}`,
  notAveraged:
    'Sem média. O índice de Gini descreve como a renda se distribui dentro de um país, e a média de vários não seria a desigualdade do conjunto.',
  notEnoughData: (share, needed) =>
    `Dados insuficientes. Os membros com dados somam ${share} da população, e são precisos ${needed} para falar por todos.`,
  notEnoughForChange: (needed) =>
    `Dados insuficientes para mostrar a variação. São precisos membros com ${needed} da população, cada um com dados nos dois anos.`,
  noRecentFigure: (period) =>
    `Sem dado recente. O último ano com dados suficientes é ${period}, antigo demais para contar.`,
  windowNotOffered: 'Este indicador não tem variação a avaliar neste período.',
  noOutput: 'O total foi zero nos dois anos.',
  average: (coverage) => `Média ponderada pela população: ${describeMembers(coverage)}.`,
  sum: (coverage) => `Soma de ${describeMembers(coverage)}.`,
  density: (coverage) => `População dividida pela área terrestre: ${describeMembers(coverage)}.`,
  worldFromSource: 'O valor mundial é o que a fonte publica.',
  worldComputed: ({ count, of, share }) =>
    `A fonte não publica um valor mundial. Ele é calculado aqui com ${count} de ${of} países e territórios, ${share} da população mundial, cada um com o peso da sua população.`,
  todaysMembers: 'Os membros de hoje contam em todos os anos.',
  latestWithin: (years) => `Cada país entra com seu último dado em ${countYearsPtBR(years)}.`,
  yearlyFigures: 'Dados anuais, porque os trimestrais não permitem uma média.',
  describeChart: (title, from, to) => `${title}, de ${from} a ${to}.`,
};
