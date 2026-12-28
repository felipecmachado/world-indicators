import type { PeerRulePhrase, PeerWords } from '../phrases';

const SIMILAR = 'mais próximos dele em renda por pessoa e em número de habitantes';
const SAME_FOR_EVERY_INDICATOR = 'A escolha não muda com o indicador do mapa.';
const LIST = new Intl.ListFormat('pt-BR');

function describePeers({ name, neighbourCount, similarCount }: PeerRulePhrase): string {
  const own = `${name}: escolha do próprio aplicativo, pois não existe uma lista oficial.`;
  if (neighbourCount === 0) return `${own} São os países ${SIMILAR}.`;
  const neighbours =
    neighbourCount === 1
      ? 'a maior economia que faz fronteira com o país no seu continente'
      : 'as duas maiores economias que fazem fronteira com o país no seu continente';
  return similarCount === 0
    ? `${own} Aqui, ${neighbours}. O aplicativo não tem dados de PIB do país, por isso não pode procurar economias parecidas.`
    : `${own} Primeiro, ${neighbours}; depois, os países ${SIMILAR}.`;
}

export const PEERS_PT_BR: PeerWords = {
  title: 'Países comparáveis',
  itsPeers: 'Com quem comparar',
  mainFigures: (name) => `${name} e países comparáveis, principais números`,
  notOnStrip: (names) =>
    `Fora da faixa, porque uma estimativa não tem posição no ranking: ${LIST.format(names)}.`,
  similarEconomies: 'Economias parecidas',
  reasons: { neighbour: 'vizinho', similar: 'renda e porte parecidos', added: 'adicionado por você' },
  chooseList: 'Países para comparar',
  chooseGroup: 'Grupos de que faz parte',
  howChosen: 'Como foram escolhidos',
  describeRule: (phrase) => {
    const { rule, name } = phrase;
    return {
      peers: describePeers(phrase),
      neighbours: `${name}: os países que fazem fronteira com ele no seu continente, das maiores economias às menores, seis no máximo. Um país sem dado de PIB fica de fora.`,
      similar: `${name}: os países ${SIMILAR}, em qualquer parte do mundo.`,
      continent: `${name}: os países do seu continente ${SIMILAR}.`,
      group: `${name}: os países do mesmo grupo ${SIMILAR}.`,
    }[rule];
  },
  basis: {
    economy: `PIB, dados mais recentes. ${SAME_FOR_EVERY_INDICATOR}`,
    similarity: `PIB per capita e população, dados mais recentes. ${SAME_FOR_EVERY_INDICATOR}`,
    both: `PIB per capita, PIB e população, dados mais recentes. ${SAME_FOR_EVERY_INDICATOR}`,
  },
  seeOverTime: 'Ver em Evolução',
  pickPeers: (name) => `${name} e países comparáveis`,
  yourList: 'Sua lista',
  backToChoice: 'Voltar à escolha do aplicativo',
  countPeers: (count) => `mais ${count} ${count === 1 ? 'país' : 'países'}`,
};
