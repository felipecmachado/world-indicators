import type { Continent } from '../data/types';
import type { Messages } from '../i18n';
import type { PeerBasis, PeerRule } from '../i18n/phrases';
import { isPeerGroupId, type CountryPeers, type Peer, type PeerListId } from './peers';
import { isPowerId } from './places';
import { getPlaceName } from './placeWording';

export interface PeerChoiceText {
  rule: string;
  basis: string;
}

export type PeerNotes = ReadonlyMap<string, string>;

const SAME_BASIS: Readonly<Record<Exclude<PeerRule, 'peers'>, PeerBasis>> = {
  neighbours: 'economy',
  similar: 'similarity',
  continent: 'similarity',
  group: 'similarity',
};

export function getPeerListName(messages: Messages, id: PeerListId, continent: Continent): string {
  if (isPeerGroupId(id)) return getPlaceName(messages, id);
  return {
    peers: messages.peers.title,
    neighbours: messages.neighbours,
    similar: messages.peers.similarEconomies,
    continent: messages.continents[continent],
  }[id];
}

export function listPeerNotes(messages: Messages, peers: readonly Peer[]): PeerNotes {
  return new Map(
    peers.flatMap(({ iso3, reason }): [string, string][] =>
      reason ? [[iso3, messages.peers.reasons[reason]]] : [],
    ),
  );
}

function getBasis(rule: PeerRule, neighbourCount: number, similarCount: number): PeerBasis {
  if (rule !== 'peers') return SAME_BASIS[rule];
  if (neighbourCount === 0) return 'similarity';
  return similarCount === 0 ? 'economy' : 'both';
}

export function describePeerChoice(
  messages: Messages,
  { peers }: CountryPeers,
  id: PeerListId,
  name: string,
): PeerChoiceText {
  const rule = isPeerGroupId(id) ? 'group' : id;
  const neighbourCount = peers.neighbour.length;
  const similarCount = peers.similar.length;
  const text = messages.peers.describeRule({ rule, name, neighbourCount, similarCount });
  const basis = messages.peers.basis[getBasis(rule, neighbourCount, similarCount)];
  if (!isPeerGroupId(id) || !isPowerId(id)) return { rule: text, basis };
  return { rule: `${text} ${messages.places.powerOrigins[id]}`, basis };
}
