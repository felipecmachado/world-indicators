import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeSeries } from './fixtures';

const FILE = makeSeries([2025], { AAA: [1] });

function stubFetch(respond: () => Promise<Response>) {
  const fetchMock = vi.fn(respond);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function importLoader() {
  return import('./loadSeries');
}

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

describe('loadSeries', () => {
  it('requests a file once for concurrent and later calls', async () => {
    const fetchMock = stubFetch(async () => Response.json(FILE));
    const { loadSeries } = await importLoader();
    const [first, second] = await Promise.all([loadSeries('TEST'), loadSeries('TEST')]);
    expect(first).toEqual(FILE);
    expect(second).toBe(first);
    expect(await loadSeries('TEST')).toBe(first);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith('/data/indicators/TEST.json');
  });

  it.each([
    ['network', async () => Promise.reject(new TypeError('offline'))],
    ['http', async () => new Response('', { status: 404 })],
    ['malformed', async () => new Response('<!doctype html>')],
    ['malformed', async () => Response.json({ ...FILE, values: { AAA: ['1'] } })],
    ['malformed', async () => Response.json({ ...FILE, periods: ['2025-Q5'] })],
    ['malformed', async () => Response.json({ ...FILE, estimates: { AAA: '01' } })],
    ['malformed', async () => Response.json({ ...FILE, breaks: { AAA: '2' } })],
    ['malformed', async () => Response.json({ ...FILE, surveys: { AAA: 'AB' } })],
    ['malformed', async () => Response.json({ ...FILE, euroArea: { AAA: '2' } })],
    ['malformed', async () => Response.json({ ...FILE, source: 'elsewhere' })],
    ['malformed', async () => Response.json({ ...FILE, code: 'OTHER' })],
  ])('reports a %s error', async (reason, respond) => {
    stubFetch(respond);
    const { loadSeries } = await importLoader();
    await expect(loadSeries('TEST')).rejects.toMatchObject({ name: 'SeriesError', code: 'TEST', reason });
  });

  it('retries after a failure', async () => {
    const { loadSeries } = await importLoader();
    stubFetch(async () => new Response('', { status: 500 }));
    await expect(loadSeries('TEST')).rejects.toThrow('HTTP 500');
    stubFetch(async () => Response.json(FILE));
    await expect(loadSeries('TEST')).resolves.toEqual(FILE);
  });
});
