import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeSeries } from './fixtures';
import {
  AHEAD_REQUESTS,
  BACKGROUND_REQUESTS,
  createSeriesLoader,
  FIRST_RETRY_MS,
  FLUSH_MS,
  LAST_RETRY_MS,
} from './seriesLoader';
import type { Series } from './types';

interface Request {
  code: string;
  priority: RequestPriority | undefined;
  succeed: () => Promise<void>;
  fail: () => Promise<void>;
}

const REST = ['A', 'B', 'C', 'D', 'E', 'F'];

function settle(): Promise<void> {
  return vi.advanceTimersByTimeAsync(0).then(() => undefined);
}

function start() {
  const requests: Request[] = [];
  const loader = createSeriesLoader(
    (code, priority) =>
      new Promise<Series>((resolve, reject) => {
        requests.push({
          code,
          priority,
          succeed: () => {
            resolve({ ...makeSeries([2025], { AAA: [1] }), code });
            return settle();
          },
          fail: () => {
            reject(new Error('offline'));
            return settle();
          },
        });
      }),
  );
  const listener = vi.fn();
  loader.subscribe(listener);
  return {
    loader,
    listener,
    listRequested: () => requests.map(({ code }) => code),
    listLoaded: () => [...loader.getLoaded().allSeries.keys()],
    listFailed: () => [...loader.getLoaded().failed],
    find: (code: string) => requests.findLast((request) => request.code === code)!,
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createSeriesLoader', () => {
  it('requests only the wanted files until the rest is asked for', async () => {
    const { loader, find, listRequested, listLoaded } = start();
    loader.want(['X', 'Y']);
    expect(listRequested()).toEqual(['X', 'Y']);
    await find('X').succeed();
    expect(listLoaded()).toEqual(['X']);
    expect(listRequested()).toEqual(['X', 'Y']);
  });

  it('requests the rest in order, a few at a time and with a low priority', async () => {
    const { loader, find, listRequested } = start();
    loader.want(['X']);
    await find('X').succeed();
    loader.loadRest(['X', ...REST]);
    expect(listRequested()).toEqual(['X', ...REST.slice(0, BACKGROUND_REQUESTS)]);
    expect([find('X').priority, find('A').priority]).toEqual([undefined, 'low']);
    await find('C').succeed();
    expect(listRequested()).toEqual(['X', ...REST.slice(0, BACKGROUND_REQUESTS + 1)]);
  });

  it('requests a picked file ahead of the queue and holds the queue until it is in', async () => {
    const { loader, find, listRequested, listLoaded } = start();
    loader.loadRest(REST);
    loader.want(['F']);
    expect(listRequested()).toEqual(['A', 'B', 'C', 'D', 'F']);
    await find('A').succeed();
    expect(listRequested()).toEqual(['A', 'B', 'C', 'D', 'F']);
    await find('F').succeed();
    expect(listLoaded()).toEqual(['A', 'F']);
    expect(listRequested()).toEqual(['A', 'B', 'C', 'D', 'F', 'E']);
  });

  it('does not request a picked file twice and shows it as soon as it is in', async () => {
    const { loader, find, listRequested, listLoaded } = start();
    loader.loadRest(['A', 'B']);
    loader.want(['A']);
    await find('A').succeed();
    expect(listLoaded()).toEqual(['A']);
    await find('B').succeed();
    loader.want(['B']);
    expect(listLoaded()).toEqual(['A', 'B']);
    expect(listRequested()).toEqual(['A', 'B']);
  });

  it('requests a hurried file ahead of the queue and shows it as soon as it is in', async () => {
    const { loader, find, listRequested, listLoaded } = start();
    loader.loadRest(REST);
    loader.hurry('F');
    expect(listRequested()).toEqual(['A', 'B', 'C', 'D', 'F']);
    expect(find('F').priority).toBeUndefined();
    await find('F').succeed();
    expect(listLoaded()).toEqual(['F']);
  });

  it('hurries a file on its way or already in without asking twice', async () => {
    const { loader, find, listRequested, listLoaded } = start();
    loader.loadRest(['A', 'B']);
    loader.hurry('A');
    await find('A').succeed();
    expect(listLoaded()).toEqual(['A']);
    await find('B').succeed();
    loader.hurry('B');
    loader.hurry('B');
    expect(listLoaded()).toEqual(['A', 'B']);
    expect(listRequested()).toEqual(['A', 'B']);
  });

  it('keeps the failure of a hurried file quiet and the picked file waited for', async () => {
    const { loader, find, listFailed, listRequested } = start();
    loader.want(['X']);
    loader.hurry('A');
    await find('A').fail();
    expect(listFailed()).toEqual([]);
    await find('X').fail();
    expect(listFailed()).toEqual(['X']);
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(listRequested()).toEqual(['X', 'A', 'A', 'X']);
  });

  it('hands over background files in groups', async () => {
    const { loader, listener, find, listLoaded } = start();
    loader.loadRest(REST);
    for (const code of REST) await find(code).succeed();
    expect(listener).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(FLUSH_MS);
    expect(listener).toHaveBeenCalledOnce();
    expect(listLoaded()).toEqual(REST);
  });

  it('reports a wanted file that fails, and asks again on a retry', async () => {
    const { loader, find, listRequested, listFailed, listLoaded } = start();
    loader.want(['X']);
    await find('X').fail();
    expect(listFailed()).toEqual(['X']);
    loader.want(['X']);
    expect([listRequested(), listFailed()]).toEqual([['X', 'X'], []]);
    await find('X').succeed();
    expect([listLoaded(), listFailed()]).toEqual([['X'], []]);
  });

  it('keeps a background failure quiet and tries again later', async () => {
    const { loader, listener, find, listRequested, listFailed, listLoaded } = start();
    loader.loadRest(['A']);
    await find('A').fail();
    expect(listener).not.toHaveBeenCalled();
    expect(listFailed()).toEqual([]);
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(listRequested()).toEqual(['A', 'A']);
    await find('A').succeed();
    await vi.advanceTimersByTimeAsync(FLUSH_MS);
    expect(listLoaded()).toEqual(['A']);
  });

  it('reports a background failure only when the file is picked and fails again', async () => {
    const { loader, find, listFailed, listRequested } = start();
    loader.loadRest(['A']);
    await find('A').fail();
    loader.want(['A']);
    expect([listRequested(), listFailed()]).toEqual([['A', 'A'], []]);
    await find('A').fail();
    expect(listFailed()).toEqual(['A']);
  });

  it('still tries a failed preview again when the background list starts later', async () => {
    const { loader, find, listRequested, listLoaded } = start();
    loader.want(['X']);
    loader.hurry('Z');
    await find('Z').fail();
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(listRequested()).toEqual(['X', 'Z']);
    loader.loadRest(['A']);
    await find('X').succeed();
    expect(listRequested()).toEqual(['X', 'Z', 'A', 'Z']);
    await find('Z').succeed();
    await vi.advanceTimersByTimeAsync(FLUSH_MS);
    expect(listLoaded()).toEqual(['X', 'Z']);
  });

  it('waits longer after each failure, up to a limit', async () => {
    const { loader, find, listRequested } = start();
    loader.loadRest(['A']);
    await find('A').fail();
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    await find('A').fail();
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(listRequested()).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(listRequested()).toHaveLength(3);
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await find('A').fail();
      await vi.advanceTimersByTimeAsync(LAST_RETRY_MS);
    }
    expect(listRequested()).toHaveLength(11);
  });

  it('loads a report ahead of the rest, more at a time and with a normal priority', async () => {
    const { loader, find, listRequested } = start();
    const codes = Array.from({ length: AHEAD_REQUESTS + 2 }, (_, index) => `R${index}`);
    loader.loadRest(REST);
    loader.loadAhead(codes);
    const free = AHEAD_REQUESTS - BACKGROUND_REQUESTS;
    expect(listRequested()).toEqual([...REST.slice(0, BACKGROUND_REQUESTS), ...codes.slice(0, free)]);
    expect(find('R0').priority).toBeUndefined();
    await find('A').succeed();
    expect(listRequested().at(-1)).toBe(codes[free]);
  });

  it('keeps the report first when the rest is asked for again', async () => {
    const { loader, find, listRequested } = start();
    const codes = Array.from({ length: AHEAD_REQUESTS + 1 }, (_, index) => `R${index}`);
    loader.loadAhead(codes);
    loader.loadRest(REST);
    await find('R0').succeed();
    expect(listRequested().at(-1)).toBe(codes.at(-1));
    await find('R1').succeed();
    expect(listRequested().at(-1)).toBe('A');
  });

  it('publishes the series of a report in groups', async () => {
    const { loader, listener, find, listLoaded } = start();
    loader.loadAhead(['A', 'B']);
    await find('A').succeed();
    await find('B').succeed();
    expect(listener).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(FLUSH_MS);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listLoaded()).toEqual(['A', 'B']);
  });

  it('reports a failure in a report, and asks again on request', async () => {
    const { loader, find, listFailed, listLoaded, listRequested } = start();
    loader.loadAhead(['A', 'B']);
    await find('A').fail();
    expect(listFailed()).toEqual(['A']);
    loader.loadAhead(['A', 'B']);
    expect([listFailed(), listRequested()]).toEqual([[], ['A', 'B', 'A']]);
    await find('A').succeed();
    await vi.advanceTimersByTimeAsync(FLUSH_MS);
    expect([listFailed(), listLoaded()]).toEqual([[], ['A']]);
  });
});
