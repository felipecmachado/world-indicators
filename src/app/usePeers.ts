import { useEffect, useState } from 'react';
import { fetchJson } from '../data/fetchJson';
import type { PeersByCode } from '../indicators';

let pending: Promise<PeersByCode> | null = null;

function loadPeers(): Promise<PeersByCode> {
  pending ??= fetchJson<PeersByCode>('peers.json').catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}

export function usePeers(iso3: string | null, canLoadAhead: boolean): PeersByCode | null {
  const [peers, setPeers] = useState<PeersByCode | null>(null);

  useEffect(() => {
    if (peers !== null || (iso3 === null && !canLoadAhead)) return;
    let isActive = true;
    loadPeers().then(
      (loaded) => isActive && setPeers(loaded),
      () => undefined,
    );
    return () => {
      isActive = false;
    };
  }, [peers, iso3, canLoadAhead]);

  return peers;
}
