import type { ListedId } from './places';

export type PeerReason = 'neighbour' | 'similar';

export type PeerNote = PeerReason | 'added';

export type OtherPeerListId = 'neighbours' | 'similar' | 'continent' | ListedId;

export type PeerListId = 'peers' | OtherPeerListId;

export interface CountryPeers {
  peers: Readonly<Record<PeerReason, readonly string[]>>;
  lists: Readonly<Partial<Record<OtherPeerListId, readonly string[]>>>;
}

export type PeersByCode = Readonly<Partial<Record<string, CountryPeers>>>;

export interface Peer {
  iso3: string;
  reason: PeerNote | null;
}

export const PEERS_LIST = 'peers';

const PLAIN_LIST_IDS = ['neighbours', 'similar', 'continent'] as const;
const PEER_GROUP_IDS: readonly ListedId[] = [
  'g20',
  'g7',
  'eu',
  'brics',
  'greatpowers',
  'middlepowers',
  'emergingpowers',
];

export function isPeerGroupId(id: PeerListId): id is ListedId {
  return PEER_GROUP_IDS.some((group) => group === id);
}

export function listPlainLists({ lists }: CountryPeers): PeerListId[] {
  return [PEERS_LIST, ...PLAIN_LIST_IDS.filter((id) => lists[id])];
}

export function listPeerGroups({ lists }: CountryPeers): ListedId[] {
  return PEER_GROUP_IDS.filter((id) => lists[id]);
}

export function pickPeerList({ lists }: CountryPeers, chosen: PeerListId): PeerListId {
  return chosen === PEERS_LIST || lists[chosen] ? chosen : PEERS_LIST;
}

export function listPeers({ peers, lists }: CountryPeers, id: PeerListId = PEERS_LIST): Peer[] {
  if (id !== PEERS_LIST) return (lists[id] ?? []).map((iso3) => ({ iso3, reason: null }));
  const read = (reason: PeerReason) => peers[reason].map((iso3): Peer => ({ iso3, reason }));
  return [...read('neighbour'), ...read('similar')];
}
