import { useEffect, useRef } from 'react';
import { readHash, replaceHash } from './address';
import type { ViewChoice } from './viewChoice';
import { parseViewLink } from './viewLink';

const SETTLE_MS = 200;

export function useViewAddress(
  link: string | null,
  isPlaying: boolean,
  openView: (view: ViewChoice) => void,
): void {
  const written = useRef<string | null>(null);

  useEffect(() => {
    if (link === null || isPlaying) return;
    const timer = setTimeout(() => {
      written.current = link;
      if (readHash() !== link) replaceHash(link);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [link, isPlaying]);

  useEffect(() => {
    const followHash = () => {
      const hash = readHash();
      if (hash !== written.current) openView(parseViewLink(hash));
    };
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, [openView]);
}
