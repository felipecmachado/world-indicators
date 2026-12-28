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

function describeEstimates(estimates: number): string {
  return estimates === 0 ? '' : ` (${estimates} con datos estimados)`;
}

function describeMembers({ count, of, share, estimates, hasMembers }: CoveragePhrase): string {
  const members = `${count} de ${of} ${hasMembers ? 'miembros' : 'países'}${describeEstimates(estimates)}`;
  return `${members}, el ${share} de la población del grupo`;
}

const TEMPERATURE_NOT_AVERAGED =
  'Sin promedio. Un promedio ponderado por la población no sería la temperatura del conjunto.';

export const PLACES_ES: PlaceWords = {
  names: {
    world: 'Mundo',
    g7: 'G7',
    g20: 'G20',
    eu: 'UE',
    brics: 'BRICS',
    greatpowers: 'Grandes potencias',
    middlepowers: 'Potencias medias',
    emergingpowers: 'Potencias emergentes',
    americas: 'Américas',
    africa: 'África',
    asia: 'Asia',
    europe: 'Europa',
    oceania: 'Oceanía',
  },
  filterCountries: 'Filtrar países',
  clearFilter: 'Quitar el filtro',
  choosePlace: 'Filtrar países por grupo',
  everyone: 'Todos',
  blocs: 'Bloques',
  powers: 'Potencias',
  regions: 'Regiones',
  verdict: 'Veredicto',
  verdicts: {
    improving: 'Mejorando',
    slowing: 'Mejor, pero más despacio',
    steady: 'Casi igual',
    worsening: 'Empeorando',
    rising: 'Subiendo',
    falling: 'Bajando',
  },
  noVerdict: 'Sin veredicto',
  group: 'Grupo',
  groups: 'Grupos',
  members: 'Miembros',
  countries: 'Países',
  latest: 'Último',
  groupOf: (count) => `Grupo de ${count} países`,
  countTerritories: (count) => `${count} países y territorios`,
  insideLabels: {
    g7: 'Miembro del G7',
    g20: 'Miembro del G20',
    eu: 'Miembro de la UE',
    brics: 'Miembro de los BRICS',
    greatpowers: 'Gran potencia',
    middlepowers: 'Potencia media',
    emergingpowers: 'Potencia emergente',
    americas: 'En las Américas',
    africa: 'En África',
    asia: 'En Asia',
    europe: 'En Europa',
    oceania: 'En Oceanía',
  },
  outsideBloc: 'Fuera del grupo',
  outsidePowers: {
    greatpowers: 'No es gran potencia',
    middlepowers: 'No es potencia media',
    emergingpowers: 'No es potencia emergente',
  },
  outsideRegion: 'Fuera de la región',
  onlyLabels: {
    g7: 'Solo miembros del G7',
    g20: 'Solo miembros del G20',
    eu: 'Solo miembros de la UE',
    brics: 'Solo miembros de los BRICS',
    greatpowers: 'Solo grandes potencias',
    middlepowers: 'Solo potencias medias',
    emergingpowers: 'Solo potencias emergentes',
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
  countPowers: (count) => `Los ${count} países`,
  countRegionMembers: (count) => `Los ${count} países y territorios`,
  counts: {
    improving: (count, slowing) =>
      slowing === 0
        ? `${count} mejorando`
        : `${count} mejorando, ${slowing} de ellos más despacio`,
    steady: (count) => `${count} ${count === 1 ? 'casi igual' : 'casi iguales'}`,
    worsening: (count) => `${count} empeorando`,
    rising: (count) => `${count} subiendo`,
    falling: (count) => `${count} bajando`,
    estimates: (count) => `${count} de ellos con datos estimados`,
    belowFloor: (count, floor) => `${count} por debajo del ${floor} en los dos años`,
    noOutput: (count) => `${count} en cero`,
    missing: (count) => `${count} sin datos`,
  },
  estimatedCaption: (caption) => `${caption}, con datos en su mayoría estimados`,
  overYears: (years) => `en ${countYearsEs(years)}`,
  notAveraged: {
    inequality:
      'Sin promedio. El índice de Gini describe cómo se reparte el ingreso dentro de un país, y el promedio de varios no sería la desigualdad del conjunto.',
    temperature: TEMPERATURE_NOT_AVERAGED,
    'temperature-against-average': TEMPERATURE_NOT_AVERAGED,
    'real-house-prices':
      'Sin promedio. Un índice solo sigue a cada país desde su propio punto de partida: el promedio de varios no sería el precio de la vivienda en el grupo.',
    'house-prices-to-income':
      'Sin promedio. Un índice solo sigue a cada país desde su propio punto de partida: el promedio de varios no diría cómo se compara la vivienda con los ingresos en el grupo.',
    'electric-car-sales':
      'Sin promedio. La cifra es una parte de los automóviles vendidos: los países tendrían que pesar por sus ventas, no por su población.',
  },
  notEnoughData: (share, needed) =>
    `Datos insuficientes. Los países con datos suman el ${share} de la población, y hace falta el ${needed} para hablar por todos.`,
  notEnoughForChange: (needed) =>
    `Datos insuficientes para mostrar la variación. Hacen falta países con el ${needed} de la población, cada uno con datos en los dos años.`,
  noRecentFigure: (period) =>
    `Sin dato reciente. El último año con datos suficientes es ${period}, demasiado antiguo para contar.`,
  windowNotOffered: 'Este indicador no tiene una variación que evaluar en este periodo.',
  noChange: 'Este indicador muestra solo los datos más recientes, sin variación en el tiempo.',
  noOutput: 'El total fue cero en los dos años.',
  average: (coverage) => `Promedio ponderado por la población: ${describeMembers(coverage)}.`,
  sum: (coverage) => `Suma de ${describeMembers(coverage)}.`,
  density: (coverage) => `Población dividida por la superficie terrestre: ${describeMembers(coverage)}.`,
  worldFromSource: 'El valor mundial es el que publica la fuente.',
  worldEstimates: (count, of) =>
    `De los ${of} países y territorios con datos, ${count} ${count === 1 ? 'tiene' : 'tienen'} una estimación.`,
  worldComputed: ({ count, of, share, estimates }) =>
    `La fuente no publica un valor mundial. Se calcula aquí con ${count} de ${of} países y territorios${describeEstimates(estimates)}, el ${share} de la población mundial, cada uno con el peso de su población.`,
  'status-share': (coverage) =>
    `Personas que viven donde la situación es “Legal”, como parte de las personas de ${describeMembers(coverage)}. Un país donde es legal solo en partes no suma nada.`,
  worldStatusShare: ({ count, of, share }) =>
    `La fuente no publica un valor mundial. La app divide las personas que viven donde la situación es “Legal” entre las personas de ${count} de los ${of} países y territorios con cifra de población, el ${share} de la población mundial. Un país donde es legal solo en partes no suma nada.`,
  todaysMembers: 'Los miembros de hoy cuentan en todos los años.',
  sameCountries: 'Los mismos países cuentan en todos los años.',
  powerOrigins: {
    greatpowers:
      'Lista propia de la aplicación, porque no existe una oficial: los cinco miembros permanentes del Consejo de Seguridad de la ONU, Alemania y Japón.',
    middlepowers:
      'Lista propia de la aplicación, porque no existe una oficial: los miembros del G20 que aquí no son grandes potencias, y España, invitada permanente del G20.',
    emergingpowers:
      'Lista propia de la aplicación, porque no existe una oficial: los miembros del G20 que el FMI clasifica como economías emergentes.',
  },
  latestWithin: (years) => `Cada país cuenta con su último dato en ${countYearsEs(years)}.`,
  yearlyFigures: 'Datos anuales, porque los trimestrales no permiten un promedio.',
  describeChart: (title, from, to) => `${title}, de ${from} a ${to}.`,
};
