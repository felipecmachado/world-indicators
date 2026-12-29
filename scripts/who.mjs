import { CANCER_DEATH_RATE_SERIES_CODE } from '../src/indicators/catalogue.ts';
import { requireShape } from './downloads.mjs';

const API_URL = 'https://xmart-api-public.who.int/DEX_CMS';
const CODE = CANCER_DEATH_RATE_SERIES_CODE;
const NAME = 'Malignant neoplasms, age-standardized death rate (per 100,000 people)';
const CANCER = 610;
const BOTH_SEXES = 'TOTAL';
const WORLD_CODE = 'WLD';
const TABLES = [
  { table: 'GHE_FULL', area: 'DIM_COUNTRY_CODE', filter: '' },
  { table: 'GHE_REGIONS', area: 'DIM_REGION_CODE', filter: " and DIM_REGION_CODE eq 'WRLD'" },
];
const COLUMNS = [
  'DIM_YEAR_CODE',
  'DIM_AGEGROUP_CODE',
  'VAL_DTHS_COUNT_NUMERIC',
  'ATTR_POPULATION_NUMERIC',
  'Sys_CommitDateUtc',
];
const WHO_STANDARD_POPULATION_2026 = new Map([
  ['Y0T1', 1.451],
  ['Y1T4', 5.755],
  ['Y5T9', 7.128],
  ['Y10T14', 7.11],
  ['Y15T19', 7.116],
  ['Y20T24', 7.15],
  ['Y25T29', 7.077],
  ['Y30T34', 6.892],
  ['Y35T39', 6.662],
  ['Y40T44', 6.345],
  ['Y45T49', 6.037],
  ['Y50T54', 5.75],
  ['Y55T59', 5.411],
  ['Y60T64', 4.966],
  ['Y65T69', 4.427],
  ['Y70T74', 3.766],
  ['Y75T79', 2.983],
  ['Y80T84', 2.084],
  ['Y_GE85', 1.89],
]);
const TOTAL_WEIGHT = [...WHO_STANDARD_POPULATION_2026.values()].reduce((sum, weight) => sum + weight, 0);
const PEOPLE = 100_000;
const DECIMALS = 4;
const TIMEOUT_MS = 180_000;

export const WHO_CODES = [CODE];

async function downloadPage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${CODE}: HTTP ${response.status}`);
  return response.json();
}

export async function readRows({ table, area, filter }, readPage = downloadPage) {
  const query = new URLSearchParams({
    $filter: `DIM_GHECAUSE_CODE eq ${CANCER} and DIM_SEX_CODE eq '${BOTH_SEXES}'${filter}`,
    $select: [area, ...COLUMNS].join(','),
    $count: 'true',
  });
  const first = await readPage(`${API_URL}/${table}?${query}`);
  const rows = [];
  for (let page = first; page; ) {
    requireShape(Array.isArray(page.value), CODE, `no rows in ${table}`);
    rows.push(...page.value);
    const next = page['@odata.nextLink'];
    page = next ? await readPage(next) : null;
  }
  const count = first['@odata.count'];
  requireShape(rows.length > 0 && rows.length === count, CODE, `${rows.length} rows of ${count}`);
  return rows.map((row) => ({ ...row, area: row[area] === 'WRLD' ? WORLD_CODE : row[area] }));
}

function groupByAge(rows, years, mapCodes) {
  const groups = new Map();
  for (const row of rows) {
    const { area, DIM_YEAR_CODE: year, DIM_AGEGROUP_CODE: age } = row;
    if (!WHO_STANDARD_POPULATION_2026.has(age) || !years.includes(String(year))) continue;
    if (!mapCodes.has(area) && area !== WORLD_CODE) continue;
    const { VAL_DTHS_COUNT_NUMERIC: deaths, ATTR_POPULATION_NUMERIC: people } = row;
    const isCount = Number.isFinite(deaths) && deaths >= 0 && Number.isFinite(people) && people > 0;
    const key = `${area} ${year}`;
    requireShape(isCount, CODE, `bad count for ${key} ${age}`);
    if (!groups.has(key)) groups.set(key, new Map());
    requireShape(!groups.get(key).has(age), CODE, `two rows for ${key} ${age}`);
    groups.get(key).set(age, { deaths, people });
  }
  return groups;
}

function standardise(groups, key) {
  const sum = [...WHO_STANDARD_POPULATION_2026].reduce((total, [age, weight]) => {
    requireShape(groups.has(age), CODE, `no ${age} for ${key}`);
    const { deaths, people } = groups.get(age);
    return total + (weight * deaths) / people;
  }, 0);
  return Number(((sum / TOTAL_WEIGHT) * PEOPLE).toFixed(DECIMALS));
}

export function readRates(rows, years, mapCodes) {
  const values = {};
  for (const [key, groups] of [...groupByAge(rows, years, mapCodes)].toSorted()) {
    const [area, year] = key.split(' ');
    values[area] ??= years.map(() => null);
    values[area][years.indexOf(year)] = standardise(groups, key);
  }
  requireShape(values[WORLD_CODE] !== undefined, CODE, 'no world figure');
  requireShape(Object.keys(values).length > 1, CODE, 'no countries');
  return values;
}

export function readUpdated(rows) {
  const updated = rows.map((row) => String(row.Sys_CommitDateUtc).slice(0, 10)).toSorted().at(-1);
  requireShape(/^\d{4}-\d{2}-\d{2}$/.test(updated), CODE, 'no date of the last update');
  return updated;
}

export async function buildWhoSeries(years, mapCodes) {
  const rows = [];
  for (const table of TABLES) rows.push(...(await readRows(table)));
  return [
    {
      code: CODE,
      name: NAME,
      source: 'who-health-estimates',
      updated: readUpdated(rows),
      periods: years,
      values: readRates(rows, years, mapCodes),
    },
  ];
}
