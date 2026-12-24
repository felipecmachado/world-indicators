import { useCallback, useEffect, useState } from 'react';
import type { ChosenYear } from './viewChoice';

export interface Playback {
  isPlaying: boolean;
  toggle: () => void;
  stop: () => void;
}

export const YEAR_MS = 800;

export function usePlayback(
  chosenYear: ChosenYear | null,
  showYear: (year: number) => void,
): Playback {
  const [isStarted, setIsStarted] = useState(false);
  const isPlaying = isStarted && chosenYear !== null;
  const year = chosenYear?.year ?? null;
  const last = chosenYear?.years.last ?? null;

  useEffect(() => {
    if (!isPlaying || year === null || last === null) return;
    const timer = setTimeout(() => {
      showYear(year + 1);
      if (year + 1 >= last) setIsStarted(false);
    }, YEAR_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, year, last, showYear]);

  const stop = useCallback(() => setIsStarted(false), []);

  const toggle = () => {
    if (!chosenYear) return;
    if (!isPlaying && chosenYear.isLatest) showYear(chosenYear.years.first);
    setIsStarted(!isPlaying);
  };

  return { isPlaying, toggle, stop };
}
