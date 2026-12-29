import { isPeriod, type Period } from './periods';
import type { Series, SeriesSource, SeriesValue } from './types';

type UnknownRecord = Record<string, unknown>;

const FLAGS = /^[01]+$/;
const SURVEYS = /^[A-Z-]+$/;
const EDITION = /^\d{4}-\d{2}$/;
const SOURCES: readonly unknown[] = [
  'world-bank',
  'ilo-modelled',
  'ilostat-quarterly',
  'ilostat-social-protection',
  'ilostat-public-sector',
  'ilostat-ai-exposure',
  'oecd-social-spending',
  'oecd-health',
  'oecd-house-prices',
  'ember',
  'who-health-estimates',
  'bis',
  'un-population',
  'world-bank-child-mortality',
  'world-bank-who',
  'world-bank-itu',
  'world-bank-edgar',
  'world-bank-ipu',
  'world-bank-un-population',
  'world-bank-un-migrant-stock',
  'world-bank-oecd',
  'world-bank-ppp',
  'world-bank-icao',
  'world-bank-imf-oecd',
  'world-bank-comtrade',
  'world-bank-imf-payments',
  'world-bank-imf-credit',
  'world-bank-imf-public-debt',
  'world-bank-wfe',
  'world-bank-imf-access',
  'world-bank-maternal-mortality',
  'world-bank-who-unicef',
  'world-bank-who-tuberculosis',
  'world-bank-fao',
  'world-bank-who-observatory',
  'world-bank-jmp',
  'world-bank-fao-population',
  'world-bank-un-urbanisation',
  'world-bank-ihme',
  'world-bank-aquastat',
  'world-bank-protected-planet',
  'world-bank-netcraft',
  'world-bank-nsf',
  'world-bank-unodc',
  'copernicus',
  'eia',
  'eia-per-person',
  'fao',
  'economist',
  'economist-per-gdp',
  'velasco',
  'compiled-laws',
  'compiled-medical-rules',
] satisfies SeriesSource[];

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

function isMarks(
  value: unknown,
  periodCount: number,
  pattern: RegExp,
): value is Record<string, string> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (marks) => typeof marks === 'string' && marks.length === periodCount && pattern.test(marks),
    )
  );
}

function isSource(value: unknown): value is SeriesSource {
  return SOURCES.includes(value);
}

function isEdition(value: unknown): value is Series['edition'] {
  return value === null || (typeof value === 'string' && EDITION.test(value));
}

export function parseSeries(data: unknown): Series | null {
  if (!isRecord(data)) return null;
  const { code, name, source, edition = null, updated, periods, values } = data;
  const { estimates = {}, breaks = {}, surveys = {}, euroArea = {} } = data;
  const { unconfirmedStarts = {} } = data;
  if (typeof code !== 'string' || typeof name !== 'string') return null;
  if (!isSource(source) || !isEdition(edition) || typeof updated !== 'string') return null;
  if (!isPeriods(periods) || !isValues(values, periods.length)) return null;
  if (!isMarks(estimates, periods.length, FLAGS)) return null;
  if (!isMarks(breaks, periods.length, FLAGS)) return null;
  if (!isMarks(surveys, periods.length, SURVEYS)) return null;
  if (!isMarks(euroArea, periods.length, FLAGS)) return null;
  if (!isMarks(unconfirmedStarts, periods.length, FLAGS)) return null;
  return {
    code,
    name,
    source,
    edition,
    updated,
    periods,
    values,
    estimates,
    breaks,
    surveys,
    euroArea,
    unconfirmedStarts,
  };
}
