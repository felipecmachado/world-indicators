import { REAL_HOUSE_PRICES_SERIES_CODE } from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';
import { readZipEntry } from './zip.mjs';

const FILE_URL = 'https://data.bis.org/static/bulk/WS_SPP_csv_col.zip';
const FILE_NAME = 'WS_SPP_csv_col.csv';
const CODE = REAL_HOUSE_PRICES_SERIES_CODE;
const NAME = 'Selected residential property prices, real (index, 2010 = 100)';
const REAL = 'R';
const INDEX_2010 = '628';
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const MISSING = ['', 'NaN'];
const OTHER_AGGREGATES = ['4T', '5R', 'XM'];
const AREAS = new Map([
  ['XW', 'WLD'],
  ['AT', 'AUT'],
  ['AU', 'AUS'],
  ['BE', 'BEL'],
  ['BG', 'BGR'],
  ['BR', 'BRA'],
  ['CA', 'CAN'],
  ['CH', 'CHE'],
  ['CL', 'CHL'],
  ['CN', 'CHN'],
  ['CO', 'COL'],
  ['CY', 'CYP'],
  ['CZ', 'CZE'],
  ['DE', 'DEU'],
  ['DK', 'DNK'],
  ['EE', 'EST'],
  ['ES', 'ESP'],
  ['FI', 'FIN'],
  ['FR', 'FRA'],
  ['GB', 'GBR'],
  ['GR', 'GRC'],
  ['HK', 'HKG'],
  ['HR', 'HRV'],
  ['HU', 'HUN'],
  ['ID', 'IDN'],
  ['IE', 'IRL'],
  ['IL', 'ISR'],
  ['IN', 'IND'],
  ['IS', 'ISL'],
  ['IT', 'ITA'],
  ['JP', 'JPN'],
  ['KR', 'KOR'],
  ['LT', 'LTU'],
  ['LU', 'LUX'],
  ['LV', 'LVA'],
  ['MA', 'MAR'],
  ['MK', 'MKD'],
  ['MT', 'MLT'],
  ['MX', 'MEX'],
  ['MY', 'MYS'],
  ['NL', 'NLD'],
  ['NO', 'NOR'],
  ['NZ', 'NZL'],
  ['PE', 'PER'],
  ['PH', 'PHL'],
  ['PL', 'POL'],
  ['PT', 'PRT'],
  ['RO', 'ROU'],
  ['RS', 'SRB'],
  ['RU', 'RUS'],
  ['SE', 'SWE'],
  ['SG', 'SGP'],
  ['SI', 'SVN'],
  ['SK', 'SVK'],
  ['TH', 'THA'],
  ['TR', 'TUR'],
  ['US', 'USA'],
  ['ZA', 'ZAF'],
]);
const WORLD_CODE = 'WLD';
const DECIMALS = 4;
const TIMEOUT_MS = 90_000;

export const BIS_CODES = [CODE];

export function readUpdated(lastModified) {
  const date = new Date(lastModified ?? Number.NaN);
  requireShape(!Number.isNaN(date.getTime()), CODE, 'no date of the last update');
  return date.toISOString().slice(0, 10);
}

function averageYear(row, year) {
  const figures = QUARTERS.map((quarter) => row[`${year}-${quarter}`]);
  requireShape(!figures.includes(undefined), CODE, `no column for a quarter of ${year}`);
  if (figures.some((figure) => MISSING.includes(figure))) return null;
  const indexes = figures.map(Number);
  const areIndexes = indexes.every((index) => Number.isFinite(index) && index > 0);
  requireShape(areIndexes, CODE, `bad index for ${row.REF_AREA} in ${year}`);
  const total = indexes.reduce((sum, index) => sum + index, 0);
  return Number((total / QUARTERS.length).toFixed(DECIMALS));
}

export function readYearlyIndexes(text, years, mapCodes) {
  const rows = parseCsv(text).filter(
    (row) => row.FREQ === 'Q' && row.VALUE === REAL && row.UNIT_MEASURE === INDEX_2010,
  );
  const values = {};
  for (const row of rows.toSorted((a, b) => (a.REF_AREA < b.REF_AREA ? -1 : 1))) {
    if (OTHER_AGGREGATES.includes(row.REF_AREA)) continue;
    const iso3 = AREAS.get(row.REF_AREA);
    requireShape(iso3 !== undefined, CODE, `unknown area "${row.REF_AREA}"`);
    requireShape(values[iso3] === undefined, CODE, `two rows for ${iso3}`);
    if (iso3 !== WORLD_CODE && !mapCodes.has(iso3)) continue;
    const indexes = years.map((year) => averageYear(row, year));
    if (indexes.some((index) => index !== null)) values[iso3] = indexes;
  }
  requireShape(values[WORLD_CODE] !== undefined, CODE, 'no world figure');
  requireShape(Object.keys(values).length > 1, CODE, 'no countries');
  return values;
}

export async function buildBisSeries(years, mapCodes) {
  const response = await fetch(FILE_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${CODE}: HTTP ${response.status}`);
  const zip = Buffer.from(await response.arrayBuffer());
  const { text } = readZipEntry(zip, FILE_NAME, CODE);
  return [
    {
      code: CODE,
      name: NAME,
      source: 'bis',
      updated: readUpdated(response.headers.get('last-modified')),
      periods: years,
      values: readYearlyIndexes(text, years, mapCodes),
    },
  ];
}
