import type { PeerRulePhrase, PeerWords } from '../phrases';

const SIMILAR = 'más cercanos a él en ingreso por persona y en número de habitantes';
const SAME_FOR_EVERY_INDICATOR = 'La elección no cambia con el indicador del mapa.';
const LIST = new Intl.ListFormat('es');

function describePeers({ name, neighbourCount, similarCount }: PeerRulePhrase): string {
  const own = `${name}: elección propia de la aplicación, porque no existe una lista oficial.`;
  if (neighbourCount === 0) return `${own} Son los países ${SIMILAR}.`;
  const neighbours =
    neighbourCount === 1
      ? 'la mayor economía que comparte frontera con el país en su continente'
      : 'las dos mayores economías que comparten frontera con el país en su continente';
  return similarCount === 0
    ? `${own} Aquí, ${neighbours}. La aplicación no tiene datos de PIB del país, así que no puede buscar economías similares.`
    : `${own} Primero, ${neighbours}; después, los países ${SIMILAR}.`;
}

export const PEERS_ES: PeerWords = {
  title: 'Países comparables',
  itsPeers: 'Con quién comparar',
  mainFigures: (name) => `${name} y países comparables, cifras principales`,
  notOnStrip: (names) =>
    `Fuera de la franja, porque una estimación no tiene puesto en el ranking: ${LIST.format(names)}.`,
  similarEconomies: 'Economías similares',
  reasons: { neighbour: 'vecino', similar: 'ingreso y tamaño similares', added: 'añadido por ti' },
  chooseList: 'Países para comparar',
  chooseGroup: 'Grupos a los que pertenece',
  howChosen: 'Cómo se eligieron',
  describeRule: (phrase) => {
    const { rule, name } = phrase;
    return {
      peers: describePeers(phrase),
      neighbours: `${name}: los países que comparten frontera con él en su continente, de las mayores economías a las menores, seis como máximo. Un país sin dato de PIB queda fuera.`,
      similar: `${name}: los países ${SIMILAR}, en cualquier parte del mundo.`,
      continent: `${name}: los países de su continente ${SIMILAR}.`,
      group: `${name}: los países del mismo grupo ${SIMILAR}.`,
    }[rule];
  },
  basis: {
    economy: `PIB, datos más recientes. ${SAME_FOR_EVERY_INDICATOR}`,
    similarity: `PIB per cápita y población, datos más recientes. ${SAME_FOR_EVERY_INDICATOR}`,
    both: `PIB per cápita, PIB y población, datos más recientes. ${SAME_FOR_EVERY_INDICATOR}`,
  },
  seeOverTime: 'Ver en Evolución',
  pickPeers: (name) => `${name} y países comparables`,
  yourList: 'Tu lista',
  backToChoice: 'Volver a la elección de la aplicación',
  countPeers: (count) => `${count} ${count === 1 ? 'país' : 'países'} más`,
};
