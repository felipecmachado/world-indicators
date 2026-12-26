import { useEffect, useRef } from 'react';
import { readHash, replaceHash } from './address';

const SETTLE_MS = 200;

export function useViewAddress(
  link: string | null,
  isPlaying: boolean,
  openLink: (link: string) => void,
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
      if (hash !== written.current) openLink(hash);
    };
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, [openLink]);
}
