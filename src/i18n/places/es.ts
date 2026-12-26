import type { CoveragePhrase, PlaceWords } from '../phrases';

const NUMBERS: readonly string[] = [
  'cero',
  'un',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
];

export function nameNumberEs(value: number): string {
  return NUMBERS[value] ?? `${value}`;
}

export function countYearsEs(years: number): string {
  return `${nameNumberEs(years)} ${years === 1 ? 'año' : 'años'}`;
}

function describeMembers({ count, of, share }: CoveragePhrase): string {
  return `${count} de ${of} miembros, el ${share} de la población del grupo`;
}

export const PLACES_ES: PlaceWords = {
  names: {
    world: 'Mundo',
    g7: 'G7',
    g20: 'G20',
    eu: 'UE',
    brics: 'BRICS',
    americas: 'Américas',
    africa: 'África',
    asia: 'Asia',
    europe: 'Europa',
    oceania: 'Oceanía',
  },
  changePlace: 'Cambiar lugar',
  choosePlace: 'Elegir un lugar',
  everyone: 'Todos',
  blocs: 'Bloques',
  regions: 'Regiones',
  verdict: 'Veredicto',
  verdicts: {
    improving: 'Mejorando',
    slowing: 'Desacelerando',
    steady: 'Estable',
    worsening: 'Empeorando',
    rising: 'Subiendo',
    falling: 'Bajando',
  },
  noVerdict: 'Sin veredicto',
  group: 'Grupo',
  groups: 'Grupos',
  members: 'Miembros',
  latest: 'Último',
  groupOf: (count) => `Grupo de ${count} países`,
  countTerritories: (count) => `${count} países y territorios`,
  insideLabels: {
    g7: 'Miembro del G7',
    g20: 'Miembro del G20',
    eu: 'Miembro de la UE',
    brics: 'Miembro de los BRICS',
    americas: 'En las Américas',
    africa: 'En África',
    asia: 'En Asia',
    europe: 'En Europa',
    oceania: 'En Oceanía',
  },
  outsideBloc: 'Fuera del grupo',
  outsideRegion: 'Fuera de la región',
  onlyLabels: {
    g7: 'Solo miembros del G7',
    g20: 'Solo miembros del G20',
    eu: 'Solo miembros de la UE',
    brics: 'Solo miembros de los BRICS',
    americas: 'Solo las Américas',
    africa: 'Solo África',
    asia: 'Solo Asia',
    europe: 'Solo Europa',
    oceania: 'Solo Oceanía',
  },
  showAllCountries: 'Mostrar todos los países',
  openMembersInLedger: (count) => `Abrir estos ${count} en el ranking`,
  openAllInLedger: 'Abrir todos los países en el ranking',
  backTo: (name) => `Volver: ${name}`,
  countBlocMembers: (count) => `Los ${count} miembros`,
  countRegionMembers: (count) => `Los ${count} países y territorios`,
  counts: {
    improving: (count, slowing) =>
      slowing === 0
        ? `${count} mejorando`
        : `${count} mejorando, ${slowing} de ellos desacelerando`,
    steady: (count) => `${count} ${count === 1 ? 'estable' : 'estables'}`,
    worsening: (count) => `${count} empeorando`,
    rising: (count) => `${count} subiendo`,
    falling: (count) => `${count} bajando`,
    noOutput: (count) => `${count} en cero`,
    missing: (count) => `${count} sin datos`,
  },
  overYears: (years) => `en ${countYearsEs(years)}`,
  notAveraged:
    'Sin promedio. El índice de Gini describe cómo se reparte el ingreso dentro de un país, y el promedio de varios no sería la desigualdad del conjunto.',
  notEnoughData: (share, needed) =>
    `Datos insuficientes. Los miembros con datos suman el ${share} de la población, y hace falta el ${needed} para hablar por todos.`,
  notEnoughForChange: (needed) =>
    `Datos insuficientes para mostrar la variación. Hacen falta miembros con el ${needed} de la población, cada uno con datos en los dos años.`,
  noRecentFigure: (period) =>
    `Sin dato reciente. El último año con datos suficientes es ${period}, demasiado antiguo para contar.`,
  windowNotOffered: 'Este indicador no tiene una variación que evaluar en este periodo.',
  noOutput: 'El total fue cero en los dos años.',
  average: (coverage) => `Promedio ponderado por la población: ${describeMembers(coverage)}.`,
  sum: (coverage) => `Suma de ${describeMembers(coverage)}.`,
  density: (coverage) => `Población dividida por la superficie terrestre: ${describeMembers(coverage)}.`,
  worldFromSource: 'El valor mundial es el que publica la fuente.',
  worldComputed: ({ count, of, share }) =>
    `La fuente no publica un valor mundial. Se calcula aquí con ${count} de ${of} países y territorios, el ${share} de la población mundial, cada uno con el peso de su población.`,
  todaysMembers: 'Los miembros de hoy cuentan en todos los años.',
  latestWithin: (years) => `Cada país cuenta con su último dato en ${countYearsEs(years)}.`,
  yearlyFigures: 'Datos anuales, porque los trimestrales no permiten un promedio.',
  describeChart: (title, from, to) => `${title}, de ${from} a ${to}.`,
};
