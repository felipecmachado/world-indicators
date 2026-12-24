import { MEDIAN_AGE_SERIES_CODE } from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';

export const OUR_WORLD_IN_DATA_CODES = [MEDIAN_AGE_SERIES_CODE];

const CHART_URL = 'https://ourworldindata.org/grapher/median-age';
const QUERY = 'v=1&csvType=full&useColumnShortNames=true';
const ESTIMATES = 'median_age__sex_all__age_all__variant_estimates';
const SOURCE = 'un-population';
const WORLD_CODE = 'WLD';
const TIMEOUT_MS = 90_000;
const MAP_CODES = new Map([
  ['OWID_WRL', WORLD_CODE],
  ['OWID_KOS', 'XKX'],
]);

async function download(extension) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${CHART_URL}.${extension}?${QUERY}`, { signal });
  if (!response.ok) throw new Error(`${MEDIAN_AGE_SERIES_CODE}: HTTP ${response.status}`);
  return response.text();
}

function readMetadata(text) {
  const column = JSON.parse(text).columns?.[ESTIMATES];
  const isDated = /^\d{4}-\d{2}-\d{2}$/.test(column?.lastUpdated);
  requireShape(typeof column?.titleLong === 'string', MEDIAN_AGE_SERIES_CODE, 'no series name');
  requireShape(isDated, MEDIAN_AGE_SERIES_CODE, 'bad "lastUpdated"');
  return { name: column.titleLong, updated: column.lastUpdated };
}

export function readEstimates(text, years, mapCodes) {
  const rows = parseCsv(text);
  requireShape(rows[0]?.[ESTIMATES] !== undefined, MEDIAN_AGE_SERIES_CODE, 'no estimates column');
  const values = new Map();
  for (const { code, year, [ESTIMATES]: estimate } of rows) {
    const iso3 = MAP_CODES.get(code) ?? code;
    if (estimate === '' || !years.includes(year)) continue;
    if (!(mapCodes.has(iso3) || iso3 === WORLD_CODE)) continue;
    const value = Number(estimate);
    requireShape(Number.isFinite(value), MEDIAN_AGE_SERIES_CODE, `bad value "${estimate}"`);
    if (!values.has(iso3)) values.set(iso3, years.map(() => null));
    values.get(iso3)[years.indexOf(year)] = value;
  }
  requireShape(values.has(WORLD_CODE), MEDIAN_AGE_SERIES_CODE, 'no world aggregate');
  requireShape(values.size > 1, MEDIAN_AGE_SERIES_CODE, 'no countries');
  return Object.fromEntries([...values].sort(([a], [b]) => (a < b ? -1 : 1)));
}

export async function buildMedianAge(years, mapCodes) {
  const { name, updated } = readMetadata(await download('metadata.json'));
  const values = readEstimates(await download('csv'), years, mapCodes);
  return { code: MEDIAN_AGE_SERIES_CODE, name, source: SOURCE, updated, periods: years, values };
}
