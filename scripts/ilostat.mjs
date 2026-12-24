import {
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  UNEMPLOYMENT_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { formatPeriod, getYear, listQuarters, readPeriod } from '../src/indicators/periods.ts';
import { dropUnfinishedQuarters, mergeSources } from './quarterly-sources.mjs';

export const ILOSTAT_CODES = [UNEMPLOYMENT_SERIES_CODE, QUARTERLY_UNEMPLOYMENT_SERIES_CODE];

const API_URL = 'https://rplumber.ilo.org';
const ADULTS = 'sex=SEX_T&classif1=AGE_YTHADULT_YGE15';
const REAL_VALUE = 'R';
const FIRST_QUARTER = '2015-Q1';
const WORLD_CODE = 'WLD';
const TIMEOUT_MS = 180_000;
const MAP_CODES = new Map([
  ['X01', WORLD_CODE],
  ['KOS', 'XKX'],
]);
const CSV_FIELD = /("(?:[^"]|"")*"|[^,\r\n]*)(,|\r?\n|$)/g;

function requireShape(isValid, code, problem) {
  if (!isValid) throw new Error(`${code}: malformed response, ${problem}`);
}

function parseCsv(text) {
  const lines = [[]];
  for (const [, field, separator] of text.trim().matchAll(CSV_FIELD)) {
    lines.at(-1).push(field.startsWith('"') ? field.slice(1, -1).replaceAll('""', '"') : field);
    if (!separator) break;
    if (separator !== ',') lines.push([]);
  }
  const [header, ...rows] = lines;
  return rows.map((row) => Object.fromEntries(header.map((name, index) => [name, row[index]])));
}

async function downloadCsv(resource) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${API_URL}/${resource}`, { signal });
  if (!response.ok) throw new Error(`ILOSTAT ${resource}: HTTP ${response.status}`);
  return parseCsv(await response.text());
}

async function requireWorldCode() {
  const areas = await downloadCsv('metadata/dic/?var=ref_area&format=.csv');
  const world = areas.find((area) => area['ref_area.label'] === 'World');
  requireShape(MAP_CODES.get(world?.ref_area) === WORLD_CODE, 'ref_area', 'World has another code');
}

function readRow(code, row) {
  const parts = readPeriod(row.time);
  const value = Number(row.obs_value);
  requireShape(code.startsWith(`${row.indicator}_`), code, 'row of another series');
  requireShape(parts !== null, code, `unexpected period "${row.time}"`);
  requireShape(Number.isFinite(value), code, `non-numeric value "${row.obs_value}"`);
  return {
    iso3: MAP_CODES.get(row.ref_area) ?? row.ref_area,
    source: row.source,
    period: formatPeriod(parts),
    value,
    isReal: row.obs_status === REAL_VALUE,
  };
}

async function downloadRows(code, firstYear, mapCodes) {
  const query = `id=${code}&${ADULTS}&timefrom=${firstYear}&format=.csv`;
  const rows = await downloadCsv(`data/indicator/?${query}`);
  requireShape(rows.length > 0, code, 'no rows');
  return rows
    .filter(({ obs_value: value }) => value !== '')
    .map((row) => readRow(code, row))
    .filter(({ iso3 }) => mapCodes.has(iso3) || iso3 === WORLD_CODE);
}

function readCatalogue(catalogue, code) {
  const entry = catalogue.find(({ id }) => id === code);
  requireShape(entry !== undefined, code, 'not in the ILOSTAT catalogue');
  const [, day, month, year] = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(entry['last.update']) ?? [];
  requireShape(year !== undefined, code, 'bad "last.update"');
  return { name: entry['indicator.label'], updated: `${year}-${month}-${day}` };
}

function readEdition(code, name) {
  const [edition] = /ILO modelled estimates, \w+\.? \d{4}/.exec(name) ?? [];
  requireShape(edition !== undefined, code, `no edition in "${name}"`);
  return edition;
}

function groupByCountry(rows) {
  const groups = [...Map.groupBy(rows, ({ iso3 }) => iso3)];
  return groups.sort(([a], [b]) => (a < b ? -1 : 1));
}

async function buildAnnual(code, catalogue, years, mapCodes) {
  const { name, updated } = readCatalogue(catalogue, code);
  const downloaded = await downloadRows(code, years[0], mapCodes);
  const rows = downloaded.filter(({ period }) => years.includes(period));
  const values = {};
  const estimates = {};
  for (const [iso3, countryRows] of groupByCountry(rows)) {
    const byYear = new Map(countryRows.map((row) => [row.period, row]));
    const entries = years.map((year) => byYear.get(year));
    values[iso3] = entries.map((entry) => entry?.value ?? null);
    if (iso3 === WORLD_CODE) continue;
    estimates[iso3] = entries.map((entry) => (entry && !entry.isReal ? '1' : '0')).join('');
  }
  requireShape(values[WORLD_CODE] !== undefined, code, 'no world aggregate');
  const source = readEdition(code, name);
  return { code, name, source, updated, periods: years, values, estimates };
}

async function buildQuarterly(code, catalogue, mapCodes) {
  const { name, updated } = readCatalogue(catalogue, code);
  const downloaded = await downloadRows(code, getYear(FIRST_QUARTER), mapCodes);
  const rows = dropUnfinishedQuarters(downloaded, new Date());
  const newest = rows.map(({ period }) => period).sort().at(-1);
  const periods = listQuarters(FIRST_QUARTER, newest);
  const values = Object.fromEntries(
    groupByCountry(rows).map(([iso3, countryRows]) => {
      const merged = mergeSources(countryRows);
      return [iso3, periods.map((period) => merged.get(period) ?? null)];
    }),
  );
  return { code, name, source: 'ILOSTAT, national quarterly figures', updated, periods, values };
}

export async function buildIlostatSeries(years, mapCodes) {
  await requireWorldCode();
  const catalogue = await downloadCsv('metadata/toc/indicator/?lang=en&format=.csv');
  return [
    await buildAnnual(UNEMPLOYMENT_SERIES_CODE, catalogue, years, mapCodes),
    await buildQuarterly(QUARTERLY_UNEMPLOYMENT_SERIES_CODE, catalogue, mapCodes),
  ];
}
