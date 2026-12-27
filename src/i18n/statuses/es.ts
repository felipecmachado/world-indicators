import type { StatusWords } from '../phrases';

function countPlaces(count: number): string {
  return count === 1 ? 'país o territorio' : 'países y territorios';
}

export const STATUSES_ES: StatusWords = {
  names: {
    legal: 'Legal',
    'court-ruling': 'Permitido por un fallo judicial',
    parts: 'Legal en partes del país',
    unions: 'Solo unión civil',
    tolerated: 'Tolerado o en pruebas',
    'not-legal': 'No es legal',
    prescription: 'Legal con receta médica',
    products: 'Solo productos específicos',
    'no-programme': 'Ningún programa encontrado',
  },
  status: 'Situación',
  sinceHead: 'Desde',
  since: (year) => `desde ${year}`,
  sinceOrEarlier: (year) => `desde ${year} o antes`,
  orEarlier: (year) => `${year} o antes`,
  startNotConfirmed: 'año de inicio sin confirmar',
  endNotConfirmed: 'año final sin confirmar',
  notConfirmed: 'Sin confirmar',
  onLastDay: (year) => `El 31 de diciembre de ${year}`,
  showSource: 'Mostrar la fuente',
  statusByYear: 'Situación año a año',
  countriesByStatus: 'Países por situación',
  describeCountry: (count, year) =>
    count === 1
      ? `El único país o territorio en esta situación en ${year}.`
      : `Uno de los ${count} países y territorios en esta situación en ${year}.`,
  describeRun: (status, from, to) => (from === to ? `${status}, ${from}` : `${status}, de ${from} a ${to}`),
  countLegal: {
    'same-sex-marriage': (count) =>
      `${countPlaces(count)} donde el matrimonio entre personas del mismo sexo es legal`,
    cannabis: (count) => `${countPlaces(count)} donde el cannabis para uso adulto es legal`,
    'medical-cannabis': (count) =>
      `${countPlaces(count)} donde el cannabis es legal con receta médica`,
  },
  shareTitles: {
    'same-sex-marriage':
      'Parte de las personas que viven donde el matrimonio entre personas del mismo sexo es legal',
    cannabis: 'Parte de las personas que viven donde el cannabis para uso adulto es legal',
    'medical-cannabis': 'Parte de las personas que viven donde el cannabis es legal con receta médica',
  },
  ofPeople: {
    'same-sex-marriage': 'de las personas viven donde es legal,',
    cannabis: 'de las personas viven donde es legal,',
    'medical-cannabis': 'de las personas viven donde es legal con receta médica,',
  },
  ofWorldPeople: 'de las personas del mundo viven en ellos',
  recentChanges: 'Cambios de situación más recientes',
  year: 'Año',
  describeChange: (from, to) => `${from} → ${to}`,
  noChanges: 'Ningún país ha cambiado de situación desde 2000.',
  rules: {
    'same-sex-marriage':
      '“Legal en partes” quiere decir que algunos estados o regiones lo permiten. “Solo unión civil” quiere decir que la pareja puede registrar una unión en todo el país, pero no casarse. Las uniones solo en algunas regiones, y las parejas reconocidas sin registro, cuentan como “no es legal”.',
    cannabis:
      '“Legal” exige una ley en vigor por la que un adulto no paga ninguna multa por tener una cantidad fijada y tiene una vía lícita para conseguirla: cultivar en casa o comprar. “Permitido por un fallo judicial”: el tribunal más alto anuló la prohibición y aún no hay una ley así. “Legal en partes”: ley de un estado o territorio. “Tolerado o en pruebas”: va contra la ley, pero por política oficial no se persigue, o se vende en pruebas oficiales. El uso solo medicinal, las multas, las sanciones y la policía que solo mira a otro lado cuentan como “no es legal”.',
    'medical-cannabis':
      '“Legal con receta médica”: el paciente puede conseguir cannabis, o preparados con THC, con receta o autorización de un médico, por una vía regulada, y no solo uno o dos medicamentos registrados. “Legal en partes”: programas de estados, no de todo el país. “Solo productos específicos”: medicamentos registrados, como nabiximols o dronabinol, o productos solo con CBD. Esta situación solo se registra cuando es la actual del país, así que un periodo anterior de este tipo aparece como “ningún programa encontrado”. El CBD vendido sin receta, el cáñamo, las pruebas cerradas y los permisos dados caso por caso no cuentan.',
  },
  describeReading: (firstStatus) =>
    `Aquí no hay un lado mejor: un color más oscuro solo quiere decir una ley más permisiva. La cifra de un grupo es la parte de sus personas que viven donde la situación es “${firstStatus}”.`,
  describePace: (first, last, count) =>
    `Una situación al año, de ${first} a ${last}, tal como era el 31 de diciembre. El mapa más reciente tiene la situación de ${count} países y territorios.`,
  updates: {
    'same-sex-marriage': (month) => `Esta versión de la base de datos es de ${month}.`,
    cannabis: (month) => `La lista se revisó por última vez en ${month}.`,
    'medical-cannabis': (month) => `La lista se revisó por última vez en ${month}.`,
  },
};
