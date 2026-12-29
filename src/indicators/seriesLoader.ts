import { loadSeries } from './loadSeries';
import type { Series, SeriesByCode } from './types';

export type LoadSeries = (code: string, priority?: RequestPriority) => Promise<Series>;

export interface LoadedSeries {
  allSeries: SeriesByCode;
  failed: ReadonlySet<string>;
}

export interface SeriesLoader {
  getLoaded: () => LoadedSeries;
  subscribe: (listener: () => void) => () => void;
  want: (codes: readonly string[]) => void;
  hurry: (code: string) => void;
  loadAhead: (codes: readonly string[]) => void;
  loadRest: (codes: readonly string[]) => void;
}

export const BACKGROUND_REQUESTS = 4;
export const AHEAD_REQUESTS = 8;
export const FLUSH_MS = 500;
export const FIRST_RETRY_MS = 5_000;
export const LAST_RETRY_MS = 300_000;

const NONE: ReadonlySet<string> = new Set();

export function createSeriesLoader(load: LoadSeries = loadSeries): SeriesLoader {
  const listeners = new Set<() => void>();
  const loading = new Set<string>();
  const failures = new Map<string, number>();
  const arrived = new Map<string, Series>();
  const hurried = new Set<string>();
  let loaded: LoadedSeries = { allSeries: new Map(), failed: NONE };
  let wanted = NONE;
  let ahead = NONE;
  let queue: string[] = [];
  let flushTimer: ReturnType<typeof setTimeout> | undefined;

  const isKnown = (code: string) =>
    loading.has(code) || arrived.has(code) || loaded.allSeries.has(code);

  const listFailed = () => new Set([...loaded.failed].filter((code) => !arrived.has(code)));

  const listWantedFailed = () => new Set([...loaded.failed].filter((code) => wanted.has(code)));

  const publish = (failed: ReadonlySet<string>) => {
    clearTimeout(flushTimer);
    flushTimer = undefined;
    const allSeries =
      arrived.size > 0 ? new Map([...loaded.allSeries, ...arrived]) : loaded.allSeries;
    arrived.clear();
    loaded = { allSeries, failed };
    listeners.forEach((listener) => listener());
  };

  const receive = (code: string, series: Series) => {
    loading.delete(code);
    failures.delete(code);
    arrived.set(code, series);
    if (hurried.delete(code) || wanted.has(code)) {
      publish(listFailed());
    } else {
      flushTimer ??= setTimeout(() => publish(listFailed()), FLUSH_MS);
    }
    loadNext();
  };

  const fail = (code: string) => {
    loading.delete(code);
    hurried.delete(code);
    const failureCount = failures.get(code) ?? 0;
    failures.set(code, failureCount + 1);
    setTimeout(() => retryQuietly(code), Math.min(FIRST_RETRY_MS * 2 ** failureCount, LAST_RETRY_MS));
    if (wanted.has(code) || ahead.has(code)) publish(new Set([...loaded.failed, code]));
    loadNext();
  };

  const start = (code: string, priority?: RequestPriority) => {
    loading.add(code);
    load(code, priority).then(
      (series) => receive(code, series),
      () => fail(code),
    );
  };

  const loadNext = () => {
    const isAhead = ahead.size > 0;
    if (!isAhead && [...wanted].some((code) => loading.has(code))) return;
    while (loading.size < (isAhead ? AHEAD_REQUESTS : BACKGROUND_REQUESTS)) {
      const code = queue.shift();
      if (code === undefined) return;
      if (!isKnown(code)) start(code, ahead.has(code) ? undefined : 'low');
    }
  };

  const retryQuietly = (code: string) => {
    if (isKnown(code)) return;
    if (wanted.has(code)) {
      start(code);
      return;
    }
    if (!queue.includes(code)) queue.push(code);
    loadNext();
  };

  return {
    getLoaded: () => loaded,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    want: (codes) => {
      wanted = new Set(codes);
      codes.filter((code) => !isKnown(code)).forEach((code) => start(code));
      if (loaded.failed.size > 0 || codes.some((code) => arrived.has(code))) publish(NONE);
      loadNext();
    },
    hurry: (code) => {
      if (loaded.allSeries.has(code)) return;
      if (arrived.has(code)) {
        publish(loaded.failed);
        return;
      }
      hurried.add(code);
      if (!loading.has(code)) start(code);
    },
    loadAhead: (codes) => {
      ahead = new Set(codes);
      queue = [...codes, ...queue.filter((code) => !ahead.has(code))];
      const failed = listWantedFailed();
      if (failed.size < loaded.failed.size) publish(failed);
      loadNext();
    },
    loadRest: (codes) => {
      const isAhead = (code: string) => ahead.has(code);
      const others = queue.filter((code) => !isAhead(code));
      queue = [...queue.filter(isAhead), ...codes, ...others];
      loadNext();
    },
  };
}
