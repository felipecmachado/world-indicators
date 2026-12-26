import { parseSeries } from './parseSeries';
import type { Series } from './types';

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

async function requestFile(code: string, priority?: RequestPriority): Promise<Response> {
  const url = `${SERIES_URL}/${encodeURIComponent(code)}.json`;
  return priority ? fetch(url, { priority }) : fetch(url);
}

async function fetchSeries(code: string, priority?: RequestPriority): Promise<Series> {
  const response = await requestFile(code, priority).catch((cause: unknown) => {
    throw new SeriesError(code, 'network', 'request failed', { cause });
  });
  if (!response.ok) throw new SeriesError(code, 'http', `HTTP ${response.status}`);

  const data: unknown = await response.json().catch((cause: unknown) => {
    throw new SeriesError(code, 'malformed', 'not valid JSON', { cause });
  });
  const series = parseSeries(data);
  if (series?.code !== code) throw new SeriesError(code, 'malformed', 'unexpected file shape');
  return series;
}

export function loadSeries(code: string, priority?: RequestPriority): Promise<Series> {
  const existing = requests.get(code);
  if (existing) return existing;

  const request = fetchSeries(code, priority).catch((error: unknown) => {
    requests.delete(code);
    throw error;
  });
  requests.set(code, request);
  return request;
}
