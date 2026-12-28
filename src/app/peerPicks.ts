import { listPeers, type PeersByCode } from '../indicators';
import type { Country } from '../data/types';
import type { CountriesByCode } from './atlasData';
import { MAX_COMPARED } from './comparison';
import type { ComparedCountry } from './useScope';

export interface PeerPicks {
  country: Country;
  peers: readonly string[];
  isExact: boolean;
  isOffered: boolean;
}

export function readPeerPicks(
  compared: readonly ComparedCountry[],
  peersByCode: PeersByCode | null,
  countries: CountriesByCode,
): PeerPicks | null {
  const [first, ...others] = compared;
  const found = first && peersByCode?.[first.iso3];
  if (!found) return null;
  const peers = listPeers(found).flatMap(({ iso3 }) => (countries.has(iso3) ? [iso3] : []));
  const missing = peers.filter((code) => !others.some(({ iso3 }) => iso3 === code));
  return {
    country: first.country,
    peers,
    isExact: missing.length === 0 && others.length === peers.length,
    isOffered: missing.length > 0 && compared.length + missing.length <= MAX_COMPARED,
  };
}
