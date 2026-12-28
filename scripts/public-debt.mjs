import {
  CENTRAL_GOVERNMENT_DEBT_SERIES_CODE,
  CENTRAL_GOVERNMENT_DEBT_TO_GDP_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { requireShape } from './downloads.mjs';

const API_URL = 'https://api.worldbank.org/v2/country/all/indicator';
const DATABASE = '20';
const YEAR_END = 'Q4';
const TABLES = [
  {
    code: CENTRAL_GOVERNMENT_DEBT_SERIES_CODE,
    countriesThatCannotBeReal: ['MKD'],
    yearsThatCannotBeReal: new Map([['KOR', ['2024']]]),
  },
  {
    code: CENTRAL_GOVERNMENT_DEBT_TO_GDP_SERIES_CODE,
    countriesThatCannotBeReal: [],
    yearsThatCannotBeReal: new Map([
      ['HND', ['2000', '2001']],
      ['KOR', ['2024']],
    ]),
  },
];
const TIMEOUT_MS = 90_000;

export const PUBLIC_DEBT_CODES = TABLES.map(({ code }) => code);

async function download(code, years) {
  const quarters = `${years[0]}Q1:${years.at(-1)}Q4`;
  const url = `${API_URL}/${code}?source=${DATABASE}&format=json&per_page=30000&date=${quarters}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${code}: HTTP ${response.status}`);
  return JSON.parse(await response.text());
}

export function readPublicDebt(table, body, years, mapCodes) {
  const { code, countriesThatCannotBeReal, yearsThatCannotBeReal } = table;
  requireShape(Array.isArray(body) && body.length === 2, code, 'expected [meta, rows]');
  const [meta, rows] = body;
  requireShape(meta?.pages === 1, code, 'expected a single page');
  requireShape(meta.sourceid === DATABASE, code, 'another database');
  requireShape(/^\d{4}-\d{2}-\d{2}$/.test(meta.lastupdated), code, 'bad "lastupdated"');
  requireShape(Array.isArray(rows) && rows.length > 0, code, 'no rows');
  requireShape(rows.length === meta.total, code, `${rows.length} rows of ${meta.total}`);
  const values = new Map();
  for (const { indicator, countryiso3code: iso3, date, value } of rows) {
    requireShape(indicator?.id === code, code, 'row of another series');
    requireShape(/^\d{4}Q[1-4]$/.test(date), code, `unexpected quarter "${date}"`);
    requireShape(value === null || Number.isFinite(value), code, 'non-numeric value');
    const year = date.slice(0, 4);
    if (value === null || !date.endsWith(YEAR_END) || !years.includes(year)) continue;
    if (!mapCodes.has(iso3) || countriesThatCannotBeReal.includes(iso3)) continue;
    if (yearsThatCannotBeReal.get(iso3)?.includes(year)) continue;
    if (!values.has(iso3)) values.set(iso3, years.map(() => null));
    values.get(iso3)[years.indexOf(year)] = value;
  }
  requireShape(values.size > 0, code, 'no countries');
  return {
    code,
    name: rows[0].indicator.value,
    source: 'world-bank-imf-public-debt',
    updated: meta.lastupdated,
    periods: years,
    values: Object.fromEntries([...values].sort(([a], [b]) => (a < b ? -1 : 1))),
  };
}

export async function buildPublicDebtSeries(years, mapCodes) {
  const allSeries = [];
  for (const table of TABLES) {
    allSeries.push(readPublicDebt(table, await download(table.code, years), years, mapCodes));
  }
  return allSeries;
}
