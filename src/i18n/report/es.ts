import type { PlaceId } from '../../indicators/places';
import type { ReportWords } from '../phrases';
import { countYearsEs } from '../places/es';

export const OF_PLACES_ES: Record<PlaceId, string> = {
  world: 'del mundo',
  g7: 'del G7',
  g20: 'del G20',
  eu: 'de la UE',
  brics: 'de los BRICS',
  greatpowers: 'de las grandes potencias',
  middlepowers: 'de las potencias medias',
  emergingpowers: 'de las potencias emergentes',
  americas: 'de las Américas',
  africa: 'de África',
  asia: 'de Asia',
  europe: 'de Europa',
  oceania: 'de Oceanía',
};

export const REPORT_ES: ReportWords = {
  title: 'Informe mundial',
  menuHint: 'Un indicador en el mundo, en los grupos y en cada país',
  allGroups: 'Todos los grupos',
  viewHints: {
    indicator: 'Un indicador, en todas partes',
    place: 'Todos los indicadores de un lugar',
    groups: 'Todos los indicadores, todos los grupos',
  },
  show: 'Mostrar',
  theme: 'Tema',
  indicator: 'Indicador',
  map: 'Mapa',
  openPlace: (place) => `Todos los indicadores ${OF_PLACES_ES[place]}`,
  openOnMap: (indicator) => `${indicator}: abrir en el mapa`,
  figureNow: (placeName) => `${placeName} hoy`,
  changeOver: (years) => `Variación en ${countYearsEs(years)}`,
  countries: 'Países mejorando · casi iguales · empeorando, o subiendo · casi iguales · bajando, o por situación o nivel',
  loading: (ready, total) => `Cargando ${ready} de ${total} indicadores`,
  describeGaps: ({ missing, atZero, belowFloor, notOffered, notAveraged, years }) =>
    [
      missing > 0 && `${missing} sin datos suficientes`,
      atZero > 0 && `${atZero} en cero en los dos años`,
      belowFloor > 0 && `${belowFloor} por debajo del nivel que publica la fuente`,
      notOffered > 0 && `${notOffered} sin variación que evaluar en ${countYearsEs(years)}`,
      notAveraged > 0 && `${notAveraged} sin promedio`,
    ]
      .filter((count) => count !== false)
      .join(' · '),
  describeSquare: (indicator, verdict) => `${indicator}: ${verdict.toLowerCase()}`,
  shareByYear: (total) =>
    total === 1
      ? 'Proporción que mejora, del único indicador con un lado mejor, por año'
      : `Proporción que mejora entre los ${total} con un lado mejor, por año`,
  now: 'hoy',
  describeYear: ({ year, share, better, total, steady, worse }) =>
    `${year ?? 'Hoy'}: ${share}\u00a0%, ${better} de ${total} mejorando, ${steady} ${steady === 1 ? 'casi igual' : 'casi iguales'}, ${worse} empeorando`,
  tooFewToJudge: (year) => `${year}: muy pocos indicadores para evaluar`,
  describeShares: ({ from, first, last }) =>
    from === null
      ? `Proporción que mejora: ${last}\u00a0% hoy.`
      : `Proporción que mejora: ${first}\u00a0% en ${from}, ${last}\u00a0% hoy.`,
  noGoodDirection: (count) =>
    count === 1
      ? 'El único indicador aquí no tiene un lado mejor, así que ningún año tiene una proporción que mejora y no hay línea que trazar.'
      : `Ninguno de estos ${count} tiene un lado mejor, así que ningún año tiene una proporción que mejora y no hay línea que trazar.`,
  noneJudged: (count) =>
    count === 1
      ? 'El único indicador aquí no se puede evaluar hoy, así que no hay proporción que mejora ni línea que trazar.'
      : `Ninguno de estos ${count} se puede evaluar hoy, así que no hay proporción que mejora ni línea que trazar.`,
  clickRow: 'Haz clic en una fila para abrir el mapa en ese indicador.',
  clickCell:
    'Haz clic en una celda para abrir el mapa en ese indicador y lugar, y en el nombre de un lugar para abrir su informe.',
  computedWorld:
    '† La fuente no publica un valor mundial. La app lo calcula con las cifras de los países.',
  computedGroups: 'La app calcula las cifras de los grupos con las de sus países.',
  quarterlyLeftOut:
    'El desempleo trimestral queda fuera: menos países lo publican y solo tiene variación de un año.',
  better: 'Mejor',
  worse: 'Peor',
  moved: 'Cambió, sin un lado mejor',
  notEnoughData: 'Datos insuficientes',
  noChange: 'Sin variación que evaluar',
  figuresNote: (years) => `Cifras: variación en ${countYearsEs(years)}, en la unidad junto al nombre`,
  underNames: 'Bajo cada nombre: indicadores que mejoran, aunque más despacio, y que empeoran',
  notAveraged: 'sin promedio',
  windowNotOffered: (years) => `sin variación en ${countYearsEs(years)}`,
  describeCell: ({ indicator, place, figure, period, change, basePeriod, verdict }) =>
    `${indicator}, ${place}: ${figure} en ${period}, ${change} desde ${basePeriod}, ${verdict.toLowerCase()}`,
  place: 'Lugar',
  nowIn: (period) => (period === null ? 'Hoy' : `Hoy, ${period}`),
  changeSince: (period) => `Variación desde ${period}`,
  countriesJudged: 'Países mejorando · casi iguales · empeorando',
  countriesMoved: 'Países subiendo · casi iguales · bajando',
  countriesByLevel: 'Países por nivel, de menor a mayor',
  describeSquares: ({ estimates, belowFloor, floor, noOutput, missing }) =>
    [
      'Un cuadrado por país',
      estimates > 0 && (estimates === 1 ? '1 es una estimación' : `${estimates} son estimaciones`),
      belowFloor > 0 && `${belowFloor} por debajo de ${floor} en los dos años, en tono claro`,
      noOutput > 0 && `${noOutput} más en cero en los dos años`,
      missing > 0 && `${missing} más sin datos`,
    ]
      .filter((part) => part !== false)
      .join(' · '),
  describeCountry: (country, change, verdict) => `${country}: ${change}, ${verdict.toLowerCase()}`,
  chooseLines: 'Grupos en el gráfico',
  noLines: 'Ninguno',
  lineTitles: {
    regions: 'Mundo y regiones',
    blocs: 'Mundo y bloques',
    powers: 'Mundo y potencias',
    none: 'Mundo',
  },
  noDataForLines: (places) => `Datos insuficientes: ${places}`,
  noStartForLines: (places) => `Nada en 2000 con que comparar: ${places}`,
  noAverageLine:
    'Sin línea: sin un promedio no hay un valor del mundo que seguir. Los cuadrados y la tabla siguen contando los países.',
  noChangeLine:
    'Sin línea: los países que informan y sus encuestas cambian de un año a otro, y una línea podría mostrar una variación que no hubo.',
  movers: {
    better: 'Los que más mejoraron',
    worse: 'Los que más empeoraron',
    rose: 'Los que más subieron',
    fell: 'Los que más bajaron',
  },
  levelEnds: { highest: 'Más altos', lowest: 'Más bajos' },
  countTied: (count) => `${count} países`,
  changeIn: (unit) => (unit === '' ? 'Variación' : `Variación, ${unit}`),
  allInLedger: 'Todos los países en el ranking',
};
