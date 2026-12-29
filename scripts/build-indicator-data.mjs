import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ADOLESCENT_FERTILITY_SERIES_CODE,
  AGED_0_TO_14_SERIES_CODE,
  AGED_65_SERIES_CODE,
  AGRICULTURAL_LAND_SERIES_CODE,
  AGRICULTURE_SHARE_SERIES_CODE,
  AIR_PASSENGERS_SERIES_CODE,
  AIR_POLLUTION_SERIES_CODE,
  ALCOHOL_CONSUMPTION_SERIES_CODE,
  ARABLE_LAND_SERIES_CODE,
  ATMS_SERIES_CODE,
  BANK_BRANCHES_SERIES_CODE,
  BIRTH_RATE_SERIES_CODE,
  BROADBAND_SUBSCRIPTIONS_SERIES_CODE,
  CEREAL_YIELD_SERIES_CODE,
  CHILD_MORTALITY_SERIES_CODE,
  CO2_EMISSIONS_SERIES_CODE,
  CO2_SERIES_CODE,
  CURRENT_ACCOUNT_SERIES_CODE,
  DEATH_RATE_SERIES_CODE,
  DRINKING_WATER_SERIES_CODE,
  ELECTRICITY_ACCESS_SERIES_CODE,
  EXPORTS_SERIES_CODE,
  FOREIGN_INVESTMENT_SERIES_CODE,
  FOREST_AREA_SERIES_CODE,
  FRESHWATER_WITHDRAWALS_SERIES_CODE,
  GDP_PER_CAPITA_SERIES_CODE,
  GDP_PER_CAPITA_PPP_SERIES_CODE,
  GDP_SERIES_CODE,
  GINI_SERIES_CODE,
  GOVERNMENT_CONSUMPTION_SERIES_CODE,
  GOVERNMENT_HEALTH_SPENDING_SERIES_CODE,
  GREENHOUSE_GASES_SERIES_CODE,
  HEALTH_SPENDING_SERIES_CODE,
  HIGH_TECH_EXPORTS_SERIES_CODE,
  HOMICIDE_RATE_SERIES_CODE,
  ICT_SERVICE_EXPORTS_SERIES_CODE,
  IMMIGRANTS_SERIES_CODE,
  INFANT_MORTALITY_SERIES_CODE,
  INFLATION_SERIES_CODE,
  INTERNET_USERS_SERIES_CODE,
  INVESTMENT_SERIES_CODE,
  MANUFACTURING_SHARE_SERIES_CODE,
  MARKET_CAPITALISATION_SERIES_CODE,
  MATERNAL_MORTALITY_SERIES_CODE,
  MEASLES_IMMUNISATION_SERIES_CODE,
  MOBILE_SUBSCRIPTIONS_SERIES_CODE,
  NET_MIGRATION_SERIES_CODE,
  OLD_AGE_DEPENDENCY_SERIES_CODE,
  OUT_OF_POCKET_HEALTH_SPENDING_SERIES_CODE,
  OVERWEIGHT_SERIES_CODE,
  POPULATION_DENSITY_SERIES_CODE,
  POPULATION_GROWTH_SERIES_CODE,
  POPULATION_SERIES_CODE,
  PRIVATE_CREDIT_SERIES_CODE,
  PROTECTED_AREAS_SERIES_CODE,
  REMITTANCES_SERIES_CODE,
  SANITATION_SERIES_CODE,
  SCIENTIFIC_ARTICLES_SERIES_CODE,
  SECURE_SERVERS_SERIES_CODE,
  SERIES_CODES,
  SERVICES_SHARE_SERIES_CODE,
  SUICIDE_RATE_SERIES_CODE,
  TRADE_SERIES_CODE,
  TUBERCULOSIS_SERIES_CODE,
  UNDERNOURISHMENT_SERIES_CODE,
  URBAN_POPULATION_SERIES_CODE,
  WOMEN_IN_PARLIAMENT_SERIES_CODE,
  WORKING_AGE_POPULATION_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { listYears } from '../src/indicators/periods.ts';
import { BIG_MAC_CODES, buildBigMacSeries } from './big-mac.mjs';
import { BIS_CODES, buildBisSeries } from './bis.mjs';
import { requireShape } from './downloads.mjs';
import { buildEiaSeries, EIA_CODES } from './eia.mjs';
import { buildEmberSeries, EMBER_CODES } from './ember.mjs';
import { buildIlostatSeries, ILOSTAT_CODES } from './ilostat.mjs';
import { buildLegalStatusSeries, LEGAL_STATUS_CODES } from './legal-statuses.mjs';
import { buildOecdSeries, OECD_CODES } from './oecd.mjs';
import { buildOurWorldInDataSeries, OUR_WORLD_IN_DATA_CODES } from './our-world-in-data.mjs';
import { writeLatestPeriods } from './latest-periods.mjs';
import { writePeers } from './peers.mjs';
import { buildPublicDebtSeries, PUBLIC_DEBT_CODES } from './public-debt.mjs';
import { fillUsInflation } from './us-inflation.mjs';
import { buildWhoSeries, WHO_CODES } from './who.mjs';

const API_URL = 'https://api.worldbank.org/v2/country/all/indicator';
const DEFAULT_SOURCE = 'world-bank';
const ORIGINAL_SOURCES = new Map([
  [HOMICIDE_RATE_SERIES_CODE, 'world-bank-unodc'],
  [INFANT_MORTALITY_SERIES_CODE, 'world-bank-child-mortality'],
  [HEALTH_SPENDING_SERIES_CODE, 'world-bank-who'],
  [INTERNET_USERS_SERIES_CODE, 'world-bank-itu'],
  [CO2_SERIES_CODE, 'world-bank-edgar'],
  [WOMEN_IN_PARLIAMENT_SERIES_CODE, 'world-bank-ipu'],
  [AGED_65_SERIES_CODE, 'world-bank-un-population'],
  [POPULATION_GROWTH_SERIES_CODE, 'world-bank-un-population'],
  [PRIVATE_CREDIT_SERIES_CODE, 'world-bank-imf-credit'],
  [MARKET_CAPITALISATION_SERIES_CODE, 'world-bank-wfe'],
  [BANK_BRANCHES_SERIES_CODE, 'world-bank-imf-access'],
  [ATMS_SERIES_CODE, 'world-bank-imf-access'],
  [TRADE_SERIES_CODE, 'world-bank-oecd'],
  [FOREIGN_INVESTMENT_SERIES_CODE, 'world-bank-imf-oecd'],
  [CURRENT_ACCOUNT_SERIES_CODE, 'world-bank-imf-oecd'],
  [REMITTANCES_SERIES_CODE, 'world-bank-imf-oecd'],
  [HIGH_TECH_EXPORTS_SERIES_CODE, 'world-bank-comtrade'],
  [ICT_SERVICE_EXPORTS_SERIES_CODE, 'world-bank-imf-payments'],
  [GDP_SERIES_CODE, 'world-bank-oecd'],
  [GDP_PER_CAPITA_PPP_SERIES_CODE, 'world-bank-ppp'],
  [INVESTMENT_SERIES_CODE, 'world-bank-oecd'],
  [AGRICULTURE_SHARE_SERIES_CODE, 'world-bank-oecd'],
  [AIR_PASSENGERS_SERIES_CODE, 'world-bank-icao'],
  [CHILD_MORTALITY_SERIES_CODE, 'world-bank-child-mortality'],
  [MATERNAL_MORTALITY_SERIES_CODE, 'world-bank-maternal-mortality'],
  [MEASLES_IMMUNISATION_SERIES_CODE, 'world-bank-who-unicef'],
  [TUBERCULOSIS_SERIES_CODE, 'world-bank-who-tuberculosis'],
  [UNDERNOURISHMENT_SERIES_CODE, 'world-bank-fao'],
  [OVERWEIGHT_SERIES_CODE, 'world-bank-who-observatory'],
  [GOVERNMENT_HEALTH_SPENDING_SERIES_CODE, 'world-bank-who'],
  [OUT_OF_POCKET_HEALTH_SPENDING_SERIES_CODE, 'world-bank-who'],
  [DRINKING_WATER_SERIES_CODE, 'world-bank-jmp'],
  [SANITATION_SERIES_CODE, 'world-bank-jmp'],
  [SUICIDE_RATE_SERIES_CODE, 'world-bank-who-observatory'],
  [ALCOHOL_CONSUMPTION_SERIES_CODE, 'world-bank-who-observatory'],
  [POPULATION_SERIES_CODE, 'world-bank-un-population'],
  [POPULATION_DENSITY_SERIES_CODE, 'world-bank-fao-population'],
  [URBAN_POPULATION_SERIES_CODE, 'world-bank-un-urbanisation'],
  [ADOLESCENT_FERTILITY_SERIES_CODE, 'world-bank-un-population'],
  [BIRTH_RATE_SERIES_CODE, 'world-bank-un-population'],
  [DEATH_RATE_SERIES_CODE, 'world-bank-un-population'],
  [NET_MIGRATION_SERIES_CODE, 'world-bank-un-population'],
  [IMMIGRANTS_SERIES_CODE, 'world-bank-un-migrant-stock'],
  [AGED_0_TO_14_SERIES_CODE, 'world-bank-un-population'],
  [CO2_EMISSIONS_SERIES_CODE, 'world-bank-edgar'],
  [GREENHOUSE_GASES_SERIES_CODE, 'world-bank-edgar'],
  [AIR_POLLUTION_SERIES_CODE, 'world-bank-ihme'],
  [FRESHWATER_WITHDRAWALS_SERIES_CODE, 'world-bank-aquastat'],
  [FOREST_AREA_SERIES_CODE, 'world-bank-fao'],
  [PROTECTED_AREAS_SERIES_CODE, 'world-bank-protected-planet'],
  [AGRICULTURAL_LAND_SERIES_CODE, 'world-bank-fao'],
  [ARABLE_LAND_SERIES_CODE, 'world-bank-fao'],
  [CEREAL_YIELD_SERIES_CODE, 'world-bank-fao'],
  [MOBILE_SUBSCRIPTIONS_SERIES_CODE, 'world-bank-itu'],
  [BROADBAND_SUBSCRIPTIONS_SERIES_CODE, 'world-bank-itu'],
  [SECURE_SERVERS_SERIES_CODE, 'world-bank-netcraft'],
  [SCIENTIFIC_ARTICLES_SERIES_CODE, 'world-bank-nsf'],
  [WORKING_AGE_POPULATION_SERIES_CODE, 'world-bank-un-population'],
  [OLD_AGE_DEPENDENCY_SERIES_CODE, 'world-bank-un-population'],
]);
const CO2_FIGURES_TOO_LOW_TO_BE_REAL = [
  'ASM',
  'FRO',
  'FSM',
  'GUM',
  'MHL',
  'MNP',
  'NRU',
  'TUV',
  'VIR',
];
const PRIVATE_CREDIT_TOO_HIGH_TO_BE_REAL = ['SYR'];
const IMMIGRANT_SHARES_TOO_LOW_TO_BE_REAL = ['MAF'];
const EXCLUDED_COUNTRIES = new Map([
  [CO2_SERIES_CODE, CO2_FIGURES_TOO_LOW_TO_BE_REAL],
  [CO2_EMISSIONS_SERIES_CODE, CO2_FIGURES_TOO_LOW_TO_BE_REAL],
  [GREENHOUSE_GASES_SERIES_CODE, CO2_FIGURES_TOO_LOW_TO_BE_REAL],
  [PRIVATE_CREDIT_SERIES_CODE, PRIVATE_CREDIT_TOO_HIGH_TO_BE_REAL],
  [IMMIGRANTS_SERIES_CODE, IMMIGRANT_SHARES_TOO_LOW_TO_BE_REAL],
]);
const CODES_WHERE_ZERO_IS_MISSING = [
  INVESTMENT_SERIES_CODE,
  GOVERNMENT_CONSUMPTION_SERIES_CODE,
  AGRICULTURE_SHARE_SERIES_CODE,
  MANUFACTURING_SHARE_SERIES_CODE,
  SERVICES_SHARE_SERIES_CODE,
  TRADE_SERIES_CODE,
  EXPORTS_SERIES_CODE,
  BROADBAND_SUBSCRIPTIONS_SERIES_CODE,
];
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORLD_FILE = path.join(ROOT, 'public', 'data', 'world.topo.json');
const OUTPUT_DIR = path.join(ROOT, 'public', 'data', 'indicators');

const FIRST_YEAR = 2000;
const LAST_YEAR = 2025;
const YEARS = listYears(FIRST_YEAR, LAST_YEAR);
const WORLD_CODE = 'WLD';
const NET_MIGRANTS_CODE = 'SM.POP.NETM';
const NET_MIGRATION_DECIMALS = 4;
const CODES_WITHOUT_WORLD = [GINI_SERIES_CODE, CURRENT_ACCOUNT_SERIES_CODE, NET_MIGRANTS_CODE];
const OTHER_SOURCE_CODES = [
  ...ILOSTAT_CODES,
  ...OUR_WORLD_IN_DATA_CODES,
  ...EIA_CODES,
  ...OECD_CODES,
  ...EMBER_CODES,
  ...BIS_CODES,
  ...PUBLIC_DEBT_CODES,
  ...WHO_CODES,
  ...BIG_MAC_CODES,
  ...LEGAL_STATUS_CODES,
];
const DERIVED_CODES = [NET_MIGRATION_SERIES_CODE];
const TIMEOUT_MS = 90_000;

async function readMapCodes() {
  const world = JSON.parse(await readFile(WORLD_FILE, 'utf8'));
  return new Set(world.objects.countries.geometries.map(({ properties }) => properties.iso3));
}

async function download(code) {
  const url = `${API_URL}/${code}?format=json&per_page=20000&date=${FIRST_YEAR}:${LAST_YEAR}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${code}: HTTP ${response.status}`);
  return JSON.parse(await response.text());
}

function validateResponse(code, body) {
  requireShape(Array.isArray(body) && body.length === 2, code, 'expected [meta, rows]');
  const [meta, rows] = body;
  requireShape(meta?.pages === 1, code, 'expected a single page');
  requireShape(/^\d{4}-\d{2}-\d{2}$/.test(meta.lastupdated), code, 'bad "lastupdated"');
  requireShape(Array.isArray(rows) && rows.length > 0, code, 'no rows');
  requireShape(rows.length === meta.total, code, `${rows.length} rows of ${meta.total}`);
  for (const row of rows) {
    requireShape(row?.indicator?.id === code, code, 'row of another series');
    requireShape(typeof row.indicator.value === 'string', code, 'row without a series name');
    requireShape(typeof row.countryiso3code === 'string', code, 'row without a country code');
    requireShape(YEARS.includes(row.date), code, `unexpected year "${row.date}"`);
    requireShape(row.value === null || Number.isFinite(row.value), code, 'non-numeric value');
  }
  return { updated: meta.lastupdated, rows };
}

function collectValues(code, rows, mapCodes) {
  const excluded = EXCLUDED_COUNTRIES.get(code) ?? [];
  const isZeroMissing = CODES_WHERE_ZERO_IS_MISSING.includes(code);
  const values = new Map();
  for (const { countryiso3code: iso3, date, value } of rows) {
    if (value === null || excluded.includes(iso3)) continue;
    if (value === 0 && isZeroMissing) continue;
    if (!mapCodes.has(iso3) && iso3 !== WORLD_CODE) continue;
    if (!values.has(iso3)) values.set(iso3, YEARS.map(() => null));
    values.get(iso3)[YEARS.indexOf(date)] = value;
  }
  const hasWorld = values.has(WORLD_CODE) || CODES_WITHOUT_WORLD.includes(code);
  requireShape(hasWorld, code, 'no world aggregate');
  requireShape(values.size > 1, code, 'no countries');
  return Object.fromEntries([...values].sort(([a], [b]) => (a < b ? -1 : 1)));
}

async function buildSeries(code, mapCodes) {
  const { updated, rows } = validateResponse(code, await download(code));
  return {
    code,
    name: rows[0].indicator.value,
    source: ORIGINAL_SOURCES.get(code) ?? DEFAULT_SOURCE,
    updated,
    periods: YEARS,
    values: collectValues(code, rows, mapCodes),
  };
}

function dividePerThousandPeople(count, people) {
  if (count === null || !people) return null;
  return Number(((count * 1000) / people).toFixed(NET_MIGRATION_DECIMALS));
}

async function buildNetMigration(mapCodes, population) {
  const migrants = await buildSeries(NET_MIGRANTS_CODE, mapCodes);
  const countries = Object.entries(migrants.values).filter(([iso3]) => iso3 !== WORLD_CODE);
  const rates = countries.map(([iso3, counts]) => {
    const people = population.values[iso3] ?? [];
    return [iso3, counts.map((count, index) => dividePerThousandPeople(count, people[index]))];
  });
  return {
    ...migrants,
    code: NET_MIGRATION_SERIES_CODE,
    name: `${migrants.name}, per 1,000 people`,
    source: ORIGINAL_SOURCES.get(NET_MIGRATION_SERIES_CODE),
    values: Object.fromEntries(rates),
  };
}

const mapCodes = await readMapCodes();
const allSeries = [
  ...(await buildIlostatSeries(YEARS, mapCodes)),
  ...(await buildOurWorldInDataSeries(YEARS, mapCodes)),
  ...(await buildOecdSeries(YEARS, mapCodes)),
  ...(await buildEmberSeries(YEARS, mapCodes)),
  ...(await buildBisSeries(YEARS, mapCodes)),
  ...(await buildPublicDebtSeries(YEARS, mapCodes)),
  ...(await buildWhoSeries(YEARS, mapCodes)),
];
for (const code of SERIES_CODES) {
  if (OTHER_SOURCE_CODES.includes(code) || DERIVED_CODES.includes(code)) continue;
  const series = await buildSeries(code, mapCodes);
  allSeries.push(code === INFLATION_SERIES_CODE ? fillUsInflation(series) : series);
}
const population = allSeries.find(({ code }) => code === POPULATION_SERIES_CODE);
allSeries.push(await buildNetMigration(mapCodes, population));
allSeries.push(...(await buildEiaSeries(YEARS, mapCodes, population)));
const gdpPerPerson = allSeries.find(({ code }) => code === GDP_PER_CAPITA_SERIES_CODE);
allSeries.push(...(await buildBigMacSeries(YEARS, mapCodes, gdpPerPerson)));
allSeries.push(...(await buildLegalStatusSeries(YEARS, mapCodes)));

await mkdir(OUTPUT_DIR, { recursive: true });
for (const series of allSeries) {
  const json = JSON.stringify(series);
  await writeFile(path.join(OUTPUT_DIR, `${series.code}.json`), json);
  const kilobytes = (json.length / 1024).toFixed(1);
  const countries = Object.keys(series.values).filter((iso3) => iso3 !== WORLD_CODE);
  console.log(`${series.code}: ${countries.length} countries, ${kilobytes} kB`);
}
await writePeers();
await writeLatestPeriods();
