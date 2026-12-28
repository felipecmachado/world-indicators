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

export interface PeersState {
  peers: PeersByCode | null;
  isPending: boolean;
}

export function usePeers(iso3: string | null, canLoadAhead: boolean): PeersState {
  const [peers, setPeers] = useState<PeersByCode | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (peers !== null || (iso3 === null && !canLoadAhead)) return;
    let isActive = true;
    loadPeers().then(
      (loaded) => isActive && setPeers(loaded),
      () => isActive && setHasFailed(true),
    );
    return () => {
      isActive = false;
    };
  }, [peers, iso3, canLoadAhead]);

  return { peers, isPending: peers === null && !hasFailed };
}
