import {
  JOBS_EXPOSED_TO_AI_SERIES_CODE,
  OLDER_PEOPLE_WITH_PENSION_SERIES_CODE,
  PUBLIC_EMPLOYEES_SERIES_CODE,
  QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  UNEMPLOYMENT_SERIES_CODE,
  WOMEN_IN_LABOUR_FORCE_SERIES_CODE,
  YOUTH_UNEMPLOYMENT_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { formatPeriod, getYear, listQuarters, readPeriod } from '../src/indicators/periods.ts';
import { parseCsv, requireShape } from './downloads.mjs';
import {
  hasEstimateNote,
  keepAfterLastBreak,
  keepAfterLastRecount,
  readAiExposure,
  sharePublicSector,
} from './ilostat-snapshots.mjs';
import { dropUnfinishedQuarters, labelSurveys, mergeSources } from './quarterly-sources.mjs';

const API_URL = 'https://rplumber.ilo.org';
const ADULTS = 'sex=SEX_T&classif1=AGE_YTHADULT_YGE15';
const ANNUAL_SLICES = [
  { code: UNEMPLOYMENT_SERIES_CODE, dataset: UNEMPLOYMENT_SERIES_CODE, people: ADULTS },
  {
    code: YOUTH_UNEMPLOYMENT_SERIES_CODE,
    dataset: UNEMPLOYMENT_SERIES_CODE,
    people: 'sex=SEX_T&classif1=AGE_YTHADULT_Y15-24',
  },
  {
    code: WOMEN_IN_LABOUR_FORCE_SERIES_CODE,
    dataset: 'EAP_2WAP_SEX_AGE_RT_A',
    people: 'sex=SEX_F&classif1=AGE_AGGREGATE_YGE15',
  },
];
const QUARTERLY_SLICE = {
  code: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  dataset: QUARTERLY_UNEMPLOYMENT_SERIES_CODE,
  people: ADULTS,
};
const PENSION_SLICE = {
  code: OLDER_PEOPLE_WITH_PENSION_SERIES_CODE,
  dataset: 'SDG_0131_SEX_SOC_RT_A',
  people: 'sex=SEX_T&classif1=SOC_CONTIG_PENSION',
};
const FIRST_PENSION_YEAR = '2009';
const PUBLIC_EMPLOYEES_SLICE = {
  code: PUBLIC_EMPLOYEES_SERIES_CODE,
  dataset: 'EMP_TEMP_SEX_INS_NB_A',
  people: 'sex=SEX_T',
};
const PUBLIC_SHARES_THAT_CANNOT_BE_REAL = new Map([
  ['CMR', ['2021']],
  ['COD', ['2016']],
  ['LTU', ['2013']],
  ['MNE', ['2022', '2023', '2024']],
  ['NLD', ['2016']],
]);
const AI_EXPOSURE_SLICE = {
  code: JOBS_EXPOSED_TO_AI_SERIES_CODE,
  dataset: 'EMP_TEMP_SEX_GAI_NB_A',
  people: 'sex=SEX_T',
};
const AI_SHARES_THAT_CANNOT_BE_REAL = new Map([['LUX', ['2024']]]);
const REAL_VALUE = 'R';
const SERIES_BREAK = 'B';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FIRST_QUARTER = '2015-Q1';
const WORLD_CODE = 'WLD';
const TIMEOUT_MS = 180_000;
const MAP_CODES = new Map([
  ['X01', WORLD_CODE],
  ['KOS', 'XKX'],
]);

export const ILOSTAT_CODES = [
  ...ANNUAL_SLICES,
  QUARTERLY_SLICE,
  PENSION_SLICE,
  PUBLIC_EMPLOYEES_SLICE,
  AI_EXPOSURE_SLICE,
].map(({ code }) => code);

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

function readRow({ code, dataset }, row) {
  const parts = readPeriod(row.time);
  const value = Number(row.obs_value);
  requireShape(dataset.startsWith(`${row.indicator}_`), code, 'row of another series');
  requireShape(parts !== null, code, `unexpected period "${row.time}"`);
  requireShape(Number.isFinite(value), code, `non-numeric value "${row.obs_value}"`);
  return {
    iso3: MAP_CODES.get(row.ref_area) ?? row.ref_area,
    source: row.source,
    period: formatPeriod(parts),
    value,
    isReal: row.obs_status === REAL_VALUE,
    isBreak: row.obs_status === SERIES_BREAK,
    classification: row.classif1,
    notes: row.note_classif ?? '',
  };
}

async function downloadRows(slice, firstYear, mapCodes) {
  const { code, dataset, people } = slice;
  const query = `id=${dataset}&${people}&timefrom=${firstYear}&format=.csv`;
  const rows = await downloadCsv(`data/indicator/?${query}`);
  requireShape(rows.length > 0, code, 'no rows');
  return rows
    .filter(({ obs_value: value }) => value !== '')
    .map((row) => readRow(slice, row))
    .filter(({ iso3 }) => mapCodes.has(iso3) || iso3 === WORLD_CODE);
}

function readCatalogue(catalogue, { code, dataset }) {
  const entry = catalogue.find(({ id }) => id === dataset);
  requireShape(entry !== undefined, code, 'not in the ILOSTAT catalogue');
  const [, day, month, year] = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(entry['last.update']) ?? [];
  requireShape(year !== undefined, code, 'bad "last.update"');
  return { name: entry['indicator.label'], updated: `${year}-${month}-${day}` };
}

function readEdition(code, name) {
  const [, month, year] = /ILO modelled estimates, (\w{3})\w*\.? (\d{4})/.exec(name) ?? [];
  requireShape(MONTHS.includes(month), code, `no edition in "${name}"`);
  return `${year}-${String(MONTHS.indexOf(month) + 1).padStart(2, '0')}`;
}

function groupByCountry(rows) {
  const groups = [...Map.groupBy(rows, ({ iso3 }) => iso3)];
  return groups.sort(([a], [b]) => (a < b ? -1 : 1));
}

function flagBreaks(entries) {
  if (!entries.some((entry) => entry?.isBreak)) return null;
  return entries.map((entry) => (entry?.isBreak ? '1' : '0')).join('');
}

function setKnown(record, iso3, marks) {
  if (marks !== null) record[iso3] = marks;
}

async function buildAnnual(slice, catalogue, years, mapCodes) {
  const { code } = slice;
  const { name, updated } = readCatalogue(catalogue, slice);
  const downloaded = await downloadRows(slice, years[0], mapCodes);
  const rows = downloaded.filter(({ period }) => years.includes(period));
  const values = {};
  const estimates = {};
  const breaks = {};
  for (const [iso3, countryRows] of groupByCountry(rows)) {
    const byYear = new Map(countryRows.map((row) => [row.period, row]));
    const entries = years.map((year) => byYear.get(year));
    values[iso3] = entries.map((entry) => entry?.value ?? null);
    setKnown(breaks, iso3, flagBreaks(entries));
    if (iso3 === WORLD_CODE) continue;
    estimates[iso3] = entries.map((entry) => (entry && !entry.isReal ? '1' : '0')).join('');
  }
  requireShape(values[WORLD_CODE] !== undefined, code, 'no world aggregate');
  const edition = readEdition(code, name);
  const source = 'ilo-modelled';
  return { code, name, source, edition, updated, periods: years, values, estimates, breaks };
}

async function buildQuarterly(slice, catalogue, mapCodes) {
  const { name, updated } = readCatalogue(catalogue, slice);
  const downloaded = await downloadRows(slice, getYear(FIRST_QUARTER), mapCodes);
  const rows = dropUnfinishedQuarters(downloaded, new Date());
  const newest = rows.map(({ period }) => period).sort().at(-1);
  const periods = listQuarters(FIRST_QUARTER, newest);
  const values = {};
  const breaks = {};
  const surveys = {};
  for (const [iso3, countryRows] of groupByCountry(rows)) {
    const merged = mergeSources(countryRows);
    const entries = periods.map((period) => merged.get(period));
    values[iso3] = entries.map((entry) => entry?.value ?? null);
    setKnown(breaks, iso3, flagBreaks(entries));
    setKnown(surveys, iso3, labelSurveys(entries));
  }
  return {
    code: slice.code,
    name,
    source: 'ilostat-quarterly',
    updated,
    periods,
    values,
    breaks,
    surveys,
  };
}

async function buildPensions(catalogue, years, mapCodes) {
  const { code } = PENSION_SLICE;
  const { name, updated } = readCatalogue(catalogue, PENSION_SLICE);
  const rows = await downloadRows(PENSION_SLICE, FIRST_PENSION_YEAR, mapCodes);
  const values = {};
  const estimates = {};
  for (const [iso3, countryRows] of groupByCountry(rows)) {
    const byYear = new Map(countryRows.map((row) => [row.period, row]));
    const entries = years.map((year) => byYear.get(year));
    if (entries.every((entry) => entry === undefined)) continue;
    values[iso3] = entries.map((entry) => entry?.value ?? null);
    const marks = entries.map((entry) => (entry && hasEstimateNote(entry.notes) ? '1' : '0')).join('');
    if (marks.includes('1')) estimates[iso3] = marks;
  }
  requireShape(values[WORLD_CODE] !== undefined, code, 'no world aggregate');
  const source = 'ilostat-social-protection';
  return {
    code,
    name: `${name}: persons above retirement age receiving a pension`,
    source,
    updated,
    periods: years,
    values,
    estimates,
  };
}

async function buildPublicEmployees(catalogue, years, mapCodes) {
  const { code } = PUBLIC_EMPLOYEES_SLICE;
  const { name, updated } = readCatalogue(catalogue, PUBLIC_EMPLOYEES_SLICE);
  const rows = await downloadRows(PUBLIC_EMPLOYEES_SLICE, years[0], mapCodes);
  const values = {};
  for (const [iso3, countryRows] of groupByCountry(rows)) {
    const shares = sharePublicSector(keepAfterLastBreak(countryRows));
    const excluded = PUBLIC_SHARES_THAT_CANNOT_BE_REAL.get(iso3) ?? [];
    const figures = years.map((year) =>
      excluded.includes(year) ? null : (shares.get(year) ?? null),
    );
    if (figures.some((figure) => figure !== null)) values[iso3] = figures;
  }
  const source = 'ilostat-public-sector';
  return {
    code,
    name: `${name}: public sector, % of the total`,
    source,
    updated,
    periods: years,
    values,
  };
}

async function buildAiExposure(catalogue, years, mapCodes) {
  const { code } = AI_EXPOSURE_SLICE;
  const { name, updated } = readCatalogue(catalogue, AI_EXPOSURE_SLICE);
  const rows = await downloadRows(AI_EXPOSURE_SLICE, years[0], mapCodes);
  const values = {};
  for (const [iso3, countryRows] of groupByCountry(rows)) {
    const excluded = AI_SHARES_THAT_CANNOT_BE_REAL.get(iso3) ?? [];
    const exposure = readAiExposure(keepAfterLastBreak(countryRows)).filter(
      ({ period }) => !excluded.includes(period),
    );
    const shares = new Map(keepAfterLastRecount(exposure).map(({ period, share }) => [period, share]));
    const figures = years.map((year) => shares.get(year) ?? null);
    if (figures.some((figure) => figure !== null)) values[iso3] = figures;
  }
  const source = 'ilostat-ai-exposure';
  return {
    code,
    name: `${name}: exposure gradients 1 to 4, % of the total`,
    source,
    updated,
    periods: years,
    values,
  };
}

export async function buildIlostatSeries(years, mapCodes) {
  await requireWorldCode();
  const catalogue = await downloadCsv('metadata/toc/indicator/?lang=en&format=.csv');
  const allSeries = [];
  for (const slice of ANNUAL_SLICES) {
    allSeries.push(await buildAnnual(slice, catalogue, years, mapCodes));
  }
  return [
    ...allSeries,
    await buildQuarterly(QUARTERLY_SLICE, catalogue, mapCodes),
    await buildPensions(catalogue, years, mapCodes),
    await buildPublicEmployees(catalogue, years, mapCodes),
    await buildAiExposure(catalogue, years, mapCodes),
  ];
}
