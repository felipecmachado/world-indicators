import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../theme/reducedMotion';
import type { ChosenYear } from './viewChoice';
import {
  createGlideRoute,
  createPlayRoute,
  createYearMotion,
  getNearestYear,
  locateWeek,
  type YearLeg,
  type YearMotion,
} from './yearMotion';

export interface YearControls {
  motion: YearMotion;
  goTo: (year: number) => void;
  drag: (position: number) => void;
  drop: () => void;
}

export interface Playback extends YearControls {
  isPlaying: boolean;
  toggle: () => void;
  stop: () => void;
}

interface ShownYears {
  chosenYear: ChosenYear | null;
  showYear: (year: number) => void;
}

const IGNORE = () => {};

export function usePlayback(
  chosenYear: ChosenYear | null,
  showYear: (year: number) => void,
): Playback {
  const [motion] = useState(createYearMotion);
  const [isStarted, setIsStarted] = useState(false);
  const isPlaying = isStarted && chosenYear !== null;
  const latest = useRef<ShownYears>({ chosenYear, showYear });
  const shownYear = useRef<number | null>(null);

  useEffect(() => {
    latest.current = { chosenYear, showYear };
    shownYear.current = chosenYear?.year ?? null;
  });
  useEffect(() => motion.rest, [motion]);

  const stop = useCallback(() => {
    motion.rest();
    setIsStarted(false);
  }, [motion]);

  const actions = useMemo(() => {
    const show = (year: number) => {
      if (year === shownYear.current) return;
      shownYear.current = year;
      latest.current.showYear(year);
    };
    const showNearest = (leg: YearLeg) => show(getNearestYear(leg));

    const glideTo = (year: number, onArrive: () => void) => {
      const from = shownYear.current ?? year;
      const leg = motion.getLeg();
      const isBeside = leg !== null && (year === leg.from || year === leg.to);
      show(year);
      if (prefersReducedMotion() || (leg === null && year === from)) onArrive();
      else {
        const start = isBeside ? leg : { from, to: year, share: 0 };
        motion.follow(createGlideRoute(start, year), IGNORE, onArrive);
      }
    };

    const play = ({ years, year, isLatest }: ChosenYear) => {
      const first = isLatest ? years.first : year;
      const route = createPlayRoute(first, years.last, prefersReducedMotion());
      setIsStarted(true);
      glideTo(first, () => motion.follow(route, showNearest, stop));
    };

    const goTo = (year: number) => {
      setIsStarted(false);
      glideTo(year, motion.rest);
    };

    return {
      play,
      goTo,
      drag: (position: number) => {
        const leg = locateWeek(position);
        setIsStarted(false);
        motion.place(leg);
        showNearest(leg);
      },
      drop: () => {
        const leg = motion.getLeg();
        if (leg) goTo(getNearestYear(leg));
      },
    };
  }, [motion, stop]);

  const { play, goTo, drag, drop } = actions;
  const toggle = () => {
    if (!chosenYear) return;
    if (isPlaying) goTo(chosenYear.year);
    else play(chosenYear);
  };

  return { isPlaying, motion, toggle, stop, goTo, drag, drop };
}
