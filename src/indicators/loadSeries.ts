import { SERIES_CODES } from './catalogue';
import { parseSeries } from './parseSeries';
import type { Series, SeriesByCode } from './types';

export type SeriesErrorReason = 'network' | 'http' | 'malformed';

export class SeriesError extends Error {
  readonly code: string;
  readonly reason: SeriesErrorReason;

  constructor(code: string, reason: SeriesErrorReason, message: string, options?: ErrorOptions) {
    super(`${code}: ${message}`, options);
    this.name = 'SeriesError';
    this.code = code;
    this.reason = reason;
  }
}

const SERIES_URL = `${import.meta.env.BASE_URL}data/indicators`;

const requests = new Map<string, Promise<Series>>();

async function fetchSeries(code: string): Promise<Series> {
  const response = await fetch(`${SERIES_URL}/${encodeURIComponent(code)}.json`).catch(
    (cause: unknown) => {
      throw new SeriesError(code, 'network', 'request failed', { cause });
    },
  );
  if (!response.ok) throw new SeriesError(code, 'http', `HTTP ${response.status}`);

  const data: unknown = await response.json().catch((cause: unknown) => {
    throw new SeriesError(code, 'malformed', 'not valid JSON', { cause });
  });
  const series = parseSeries(data);
  if (series?.code !== code) throw new SeriesError(code, 'malformed', 'unexpected file shape');
  return series;
}

export function loadSeries(code: string): Promise<Series> {
  const existing = requests.get(code);
  if (existing) return existing;

  const request = fetchSeries(code).catch((error: unknown) => {
    requests.delete(code);
    throw error;
  });
  requests.set(code, request);
  return request;
}

export async function loadAllSeries(): Promise<SeriesByCode> {
  const allSeries = await Promise.all(SERIES_CODES.map(loadSeries));
  return new Map(allSeries.map((series) => [series.code, series]));
}
