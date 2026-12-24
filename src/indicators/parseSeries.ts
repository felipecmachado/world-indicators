import { isPeriod, type Period } from './periods';
import type { Series, SeriesValue } from './types';

type UnknownRecord = Record<string, unknown>;

const ESTIMATE_FLAGS = /^[01]+$/;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPeriods(value: unknown): value is Period[] {
  return Array.isArray(value) && value.length > 0 && value.every(isPeriod);
}

function isSeriesValue(value: unknown): value is SeriesValue {
  return value === null || Number.isFinite(value);
}

function isValues(value: unknown, periodCount: number): value is Series['values'] {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (row) => Array.isArray(row) && row.length === periodCount && row.every(isSeriesValue),
    )
  );
}

function isEstimates(value: unknown, periodCount: number): value is Series['estimates'] {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (flags) =>
        typeof flags === 'string' && flags.length === periodCount && ESTIMATE_FLAGS.test(flags),
    )
  );
}

export function parseSeries(data: unknown): Series | null {
  if (!isRecord(data)) return null;
  const { code, name, source, updated, periods, values, estimates = {} } = data;
  if (typeof code !== 'string' || typeof name !== 'string') return null;
  if (typeof source !== 'string' || typeof updated !== 'string') return null;
  if (!isPeriods(periods) || !isValues(values, periods.length)) return null;
  if (!isEstimates(estimates, periods.length)) return null;
  return { code, name, source, updated, periods, values, estimates };
}
