export interface YearLeg {
  from: number;
  to: number;
  share: number;
}

export interface RouteStep {
  leg: YearLeg;
  hasArrived: boolean;
}

export type YearRoute = (elapsed: number) => RouteStep;

export interface YearMotion {
  getLeg: () => YearLeg | null;
  subscribe: (listener: () => void) => () => void;
}

export interface YearMotionControls extends YearMotion {
  place: (leg: YearLeg) => void;
  follow: (route: YearRoute, onStep: (leg: YearLeg) => void, onArrive: () => void) => void;
  rest: () => void;
}

export const WEEKS_PER_YEAR = 52;
export const YEAR_MS = 1560;
export const GLIDE_MS = 450;

export function getPosition({ from, to, share }: YearLeg): number {
  return from + (to - from) * share;
}

export function getNearestYear({ from, to, share }: YearLeg): number {
  return share < 0.5 ? from : to;
}

export function locateWeek(position: number): YearLeg {
  const from = Math.floor(position);
  const week = Math.round((position - from) * WEEKS_PER_YEAR);
  return { from, to: from + 1, share: week / WEEKS_PER_YEAR };
}

export function createPlayRoute(first: number, last: number, isStepped: boolean): YearRoute {
  return (elapsed) => {
    const position = Math.min(last, first + elapsed / YEAR_MS);
    return {
      leg: locateWeek(isStepped ? Math.floor(position) : position),
      hasArrived: position >= last,
    };
  };
}

export function createGlideRoute(start: YearLeg, year: number): YearRoute {
  const end = year === start.to ? 1 : 0;
  return (elapsed) => {
    const progress = Math.min(1, elapsed / GLIDE_MS);
    const eased = 1 - (1 - progress) ** 3;
    return {
      leg: { ...start, share: start.share + (end - start.share) * eased },
      hasArrived: progress === 1,
    };
  };
}

export function createYearMotion(): YearMotionControls {
  const listeners = new Set<() => void>();
  let leg: YearLeg | null = null;
  let frame = 0;

  const move = (next: YearLeg | null) => {
    if (next === leg) return;
    leg = next;
    for (const listener of listeners) listener();
  };

  return {
    getLeg: () => leg,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    place: (next) => {
      cancelAnimationFrame(frame);
      move(next);
    },
    follow: (route, onStep, onArrive) => {
      cancelAnimationFrame(frame);
      const startedAt = performance.now();
      const step = (now: number) => {
        const { leg: next, hasArrived } = route(Math.max(0, now - startedAt));
        frame = requestAnimationFrame(step);
        if (!leg || getPosition(next) !== getPosition(leg)) {
          move(next);
          onStep(next);
        }
        if (!hasArrived) return;
        cancelAnimationFrame(frame);
        onArrive();
      };
      frame = requestAnimationFrame(step);
    },
    rest: () => {
      cancelAnimationFrame(frame);
      move(null);
    },
  };
}
