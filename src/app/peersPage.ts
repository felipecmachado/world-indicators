import {
  listPeers,
  pickPeerList,
  PEERS_LIST,
  type ComparisonRow,
  type Peer,
  type Series,
} from '../indicators';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import { toSlots, type ComparedSlots } from './comparison';
import type { PageList } from './pageList';
import type { SelectedCountry } from './useAtlas';
import type { ComparedCountry } from './useScope';

export interface PeersScope {
  pageList: PageList;
  slots: ComparedSlots;
  peers: readonly Peer[];
  lines: readonly ComparedCountry[];
}

export interface PeersPage extends PeersScope {
  rows: readonly ComparisonRow[];
  quarterlySeries: Series | null;
}

export function readPeersScope(
  { country, peers }: Pick<SelectedCountry, 'country' | 'peers'>,
  chosen: PageList | null,
  countries: CountriesByCode,
): PeersScope | null {
  const { iso3 } = country;
  const own = chosen?.iso3 === iso3 ? chosen : null;
  const list = peers ? pickPeerList(peers, own?.list ?? PEERS_LIST) : PEERS_LIST;
  const listed = (peers ? listPeers(peers, list) : []).filter((peer) => countries.has(peer.iso3));
  const edited = own?.edited?.map((code) => (code && countries.has(code) ? code : null)) ?? null;
  const slots = edited ?? toSlots([iso3, ...listed.map((peer) => peer.iso3)]);
  const lines = slots.flatMap((code, slot): ComparedCountry[] => {
    const found = code === null ? undefined : countries.get(code);
    return found ? [{ iso3: found.iso3, slot, color: COMPARED_COLORS[slot], country: found }] : [];
  });
  const others = lines.filter((line) => line.iso3 !== iso3);
  if (!peers && others.length === 0) return null;
  return {
    pageList: { iso3, list, edited },
    slots,
    peers: others.map(
      ({ iso3: code }) =>
        listed.find((peer) => peer.iso3 === code) ?? { iso3: code, reason: 'added' },
    ),
    lines,
  };
}
