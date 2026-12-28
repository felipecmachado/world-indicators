import {
  listPeers,
  pickPeerList,
  type ComparisonRow,
  type Peer,
  type PeerListId,
  type Series,
} from '../indicators';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import type { SelectedCountry } from './useAtlas';
import type { ComparedCountry } from './useScope';

export interface PeersScope {
  list: PeerListId;
  peers: readonly Peer[];
  lines: readonly ComparedCountry[];
}

export interface PeersPage extends PeersScope {
  rows: readonly ComparisonRow[];
  quarterlySeries: Series | null;
}

export interface PageList {
  iso3: string;
  list: PeerListId;
}

export function readPeersScope(
  { country, peers }: Pick<SelectedCountry, 'country' | 'peers'>,
  chosen: PeerListId,
  countries: CountriesByCode,
): PeersScope | null {
  if (!peers) return null;
  const list = pickPeerList(peers, chosen);
  const listed = listPeers(peers, list).filter(({ iso3 }) => countries.has(iso3));
  const lines = [country.iso3, ...listed.map(({ iso3 }) => iso3)].flatMap(
    (iso3, slot): ComparedCountry[] => {
      const found = countries.get(iso3);
      return found ? [{ iso3, slot, color: COMPARED_COLORS[slot], country: found }] : [];
    },
  );
  return { list, peers: listed, lines };
}
