import type { PlaceId } from '../../indicators/places';
import type { BarWords } from '../phrases';

const PLACES: Record<PlaceId, string> = {
  world: 'el Mundo',
  g7: 'el G7',
  g20: 'el G20',
  eu: 'la Unión Europea',
  brics: 'los BRICS',
  greatpowers: 'las grandes potencias',
  middlepowers: 'las potencias medias',
  emergingpowers: 'las potencias emergentes',
  americas: 'las Américas',
  africa: 'África',
  asia: 'Asia',
  europe: 'Europa',
  oceania: 'Oceanía',
};

function countYears(years: number): string {
  return `${years} ${years === 1 ? 'año' : 'años'}`;
}

const NAMES_SHOWN = 3;
const LIST = new Intl.ListFormat('es');

export const BAR_ES: BarWords = {
  view: 'Vista',
  views: { map: 'Mapa', ranking: 'Ranking', time: 'Evolución', summary: 'Resumen' },
  menu: 'Idioma y enlace',
  inCountry: (name) => ({ preposition: 'en', name }),
  inCountries: (names) => ({
    preposition: 'en',
    name: names.length > NAMES_SHOWN ? `${names[0]} y ${names.length - 1} más` : LIST.format(names),
    shortName: names.length === 1 ? names[0] : `${names.length} países`,
  }),
  inPeers: (country, peerCount) => ({
    preposition: 'en',
    name: `${country} y ${peerCount} ${peerCount === 1 ? 'comparable' : 'comparables'}`,
    shortName: `${peerCount + 1} países`,
  }),
  inColours: ({ countries, count, names }) => ({
    preposition: 'en',
    name:
      names.length === 1 ? `${countries}: ${names[0]}` : `${countries}, ${names.length} colores`,
    shortName: `${count} ${count === 1 ? 'país' : 'países'}`,
  }),
  whereTabs: 'De dónde elegir',
  places: 'Lugares',
  colours: 'Colores',
  placesTitle: 'Mundo, regiones y grupos',
  countriesTitle: 'Países que eliges',
  coloursTitle: 'Países de un color',
  coloursNote: 'Lo mismo que hacer clic en el color de la leyenda. Puedes elegir más de uno.',
  firstLines: (shown, total) => `Los primeros ${shown} de ${total} países, en el orden del ranking.`,
  noColourCountries: 'Ningún país de aquí tiene ese color.',
  standing: (name, order, hasPeers) =>
    `${name}${hasPeers ? ' y países comparables' : ''} en el ranking, ${
      {
        'lowest-level': 'del valor más bajo al más alto',
        'highest-level': 'del valor más alto al más bajo',
        'largest-fall': 'de la mayor caída al mayor aumento',
        'largest-rise': 'del mayor aumento a la mayor caída',
      }[order]
    }`,
  itsPlaces: (name) => `${name}, sus grupos y el Mundo`,
  pressCountry: 'Haz clic en un país para ver su historia.',
  countries: 'Países',
  countPicked: (count) => (count === 1 ? '1 de 10 elegido' : `${count} de 10 elegidos`),
  clearPicked: 'Quitar todos',
  pickedNote: 'Hasta diez. Mayús + clic en un país, en cualquier vista, hace lo mismo.',
  notPicked: 'No elegido',
  seeOverTime: 'Ver su evolución',
  worldAnd: (name) => `Mundo y ${name}`,
  pickForLine: 'Elige un país aquí y pasa a ser el “dónde”, con su línea en este gráfico.',
  quarterlyWorldNote:
    'No hay línea para el Mundo ni para un grupo: pocos países informan por trimestre. Elige un país para ver sus trimestres.',
  sentence: 'Qué muestra la app',
  where: 'Dónde',
  when: 'Cuándo',
  inPlace: (place) => ({ preposition: 'en', name: PLACES[place] }),
  latestFigure: (period) => `más reciente, ${period}`,
  latestFigures: (from, to) => `más recientes, ${from} a ${to}`,
  shortLatestFigures: 'más recientes',
  figureIn: (period) => `en ${period}`,
  figuresFrom: (from, to) => `de ${from} a ${to}`,
  changeSince: (from) => `variación desde ${from}`,
  pastChange: (from, to) => `en ${to}, variación desde ${from}`,
  changeOver: (years) => `variación en unos ${countYears(years)}`,
  pastChangeOver: (years, to) => `en ${to}, variación en unos ${countYears(years)}`,
  latestQuarter: (period) => `último trimestre, ${period}`,
  changeOnYear: 'variación en un año',
  statusOn: (year) => `el 31 de diciembre de ${year}`,
  latestStatus: (year) => `más reciente, 31 de diciembre de ${year}`,
  shortChange: (from) => `desde ${from}`,
  shortPastChange: (from, to) => `de ${from} a ${to}`,
  shortChangeOver: (years) => `en unos ${countYears(years)}`,
  shortChangeOnYear: 'en un año',
  sinceHead: (period) => `Desde ${period}`,
  whichYear: 'Qué año',
  whichQuarter: 'Qué trimestre',
  latestQuarters: (from, to) =>
    from === to ? `Más reciente, ${to}` : `Más recientes, ${from} a ${to}`,
  quartersNote:
    'Los países publican en momentos distintos, así que cada uno muestra su último trimestre.',
  play: 'Reproducir',
  whatToShow: 'Qué mostrar',
  latest: 'Más reciente',
  latestFigureOnly: 'El valor más reciente',
  latestQuarterOnly: 'El último trimestre',
  latestStatusOnly: 'La situación más reciente',
  figureOfYear: (year) => `El valor de ${year}`,
  figureUpTo: (year) => `El valor más reciente hasta ${year}`,
  lawOnLastDay: (year) => `La ley el 31 de diciembre de ${year}`,
  span: (from, to) => `${from} a ${to}`,
  lastDay: (year) => `31 de diciembre de ${year}`,
  changeSinceYear: 'La variación desde…',
  changeOverYears: 'La variación en unos…',
  changeOnYearEarlier: 'La variación en un año',
  notHere: 'no hay',
  valueInPlace: (value, place) => `${value} en ${PLACES[place]}`,
  countCountries: (count) => `${count} ${count === 1 ? 'país' : 'países'}`,
  startYears: 'Variación desde qué año',
  spans: 'Variación en cuántos años',
  countYears,
  startYearsNote: 'Siempre 1, 3, 5 o 10 años antes del año que elegiste.',
  ownYearsNote: 'Cada país tiene sus dos años, separados más o menos por ese tiempo.',
  shortSpansNote:
    'Los de línea discontinua no se pueden elegir: en tan poco tiempo muchos países apenas cambian.',
  latestOfEach: (from, to) => `Cada país muestra su valor más reciente, de ${from} a ${to}.`,
  yearlyPlacesNote:
    'El Mundo y los grupos solo tienen valores anuales: pocos países publican por trimestre.',
  whyNoChange: '¿Por qué no hay variación?',
  noChangeReasons: {
    status:
      'Una ley tiene una situación, no un valor que sube o baja. Reproduce los años para ver cómo se extiende. El Resumen muestra los últimos cambios.',
    surveys:
      'Los valores vienen de años y encuestas distintos, o casi nunca cambian. La variación podría ser una que no ocurrió.',
    'same-map':
      'El promedio que se descuenta no cambia, así que este sería el mismo mapa de la variación de la temperatura.',
  },
  whyNoFigure: '¿Por qué no hay valor?',
  indexReason:
    'Es un índice, 100 en el mismo año en todos los países. Dice cuánto cambiaron los precios, nunca dónde la vivienda cuesta más.',
  frequency: 'Datos',
  show: 'Mostrar',
  close: 'Cerrar',
  closeYears: 'Cerrar los años y mostrar el más reciente',
};
