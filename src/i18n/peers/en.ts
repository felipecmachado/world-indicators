import type { PeerRulePhrase, PeerWords } from '../phrases';

const SIMILAR = 'closest to it in income per person and number of people';
const SAME_FOR_EVERY_INDICATOR = 'The choice does not change with the indicator on the map.';
const LIST = new Intl.ListFormat('en-US');

function describePeers({ name, neighbourCount, similarCount }: PeerRulePhrase): string {
  const own = "The app's own choice, since no official list exists";
  if (neighbourCount === 0) {
    return `${own}: the countries closest to ${name} in income per person and number of people.`;
  }
  const neighbours =
    neighbourCount === 1
      ? `the largest economy that shares a border with ${name} on its continent`
      : `the two largest economies that share a border with ${name} on its continent`;
  return similarCount === 0
    ? `${own}: ${neighbours}. The app has no GDP figures for ${name}, so it cannot look for similar economies.`
    : `${own}: ${neighbours}, then the countries ${SIMILAR}.`;
}

export const PEERS_EN: PeerWords = {
  title: 'Peers',
  itsPeers: 'Its peers',
  mainFigures: (name) => `${name} and its peers, main figures`,
  notOnStrip: (names) =>
    `Not on the strip, because an estimate has no rank: ${LIST.format(names)}.`,
  similarEconomies: 'Similar economies',
  reasons: { neighbour: 'neighbour', similar: 'similar income and size', added: 'added by you' },
  chooseList: 'Countries to compare with',
  chooseGroup: 'Groups it belongs to',
  howChosen: 'How these were chosen',
  describeRule: (phrase) => {
    const { rule, name } = phrase;
    return {
      peers: describePeers(phrase),
      neighbours: `The countries that share a border with ${name} on its continent, the largest economies first and six at most. A country without a GDP figure is left out.`,
      similar: `The countries closest to ${name} in income per person and number of people, anywhere in the world.`,
      continent: `The countries on the continent of ${name} that are ${SIMILAR}.`,
      group: `The countries of the same group as ${name} that are ${SIMILAR}.`,
    }[rule];
  },
  basis: {
    economy: `GDP, latest figures. ${SAME_FOR_EVERY_INDICATOR}`,
    similarity: `GDP per capita and population, latest figures. ${SAME_FOR_EVERY_INDICATOR}`,
    both: `GDP per capita, GDP and population, latest figures. ${SAME_FOR_EVERY_INDICATOR}`,
  },
  seeOverTime: 'See them in Over time',
  pickPeers: (name) => `The peers of ${name}`,
  yourList: 'Your list',
  backToChoice: "Back to the app's choice",
  countPeers: (count) => `${count} ${count === 1 ? 'country' : 'countries'}`,
};
