import { ELECTRIC_CAR_SALES_SERIES_CODE } from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';

const FILE_URL =
  'https://files.ember-energy.org/public-downloads/transport/outputs/monthly_ev_sales.csv';
const CODE = ELECTRIC_CAR_SALES_SERIES_CODE;
const NAME = 'Battery-electric and plug-in hybrid cars (% of new car registrations)';
const WORLD_CODE = 'WLD';
const WORLD_AREA = 'World';
const COUNTRY = 'Country or economy';
const ELECTRIC = 'Electric vehicle (BEV+PHEV)';
const ALL_CARS = 'All drivetrains';
const PACES = new Map([
  ['Monthly', { column: 'Registrations', months: 1 }],
  ['Quarterly', { column: 'Rolling 3-month registrations', months: 3 }],
]);
const MONTHS_IN_YEAR = 12;
const FIRST_ESTIMATED_YEARS = new Map([
  [WORLD_CODE, '2016'],
  ['TUR', '2024'],
]);
const DECIMALS = 4;
const TIMEOUT_MS = 90_000;

export const EMBER_CODES = [CODE];

export function readUpdated(lastModified) {
  const date = new Date(lastModified ?? Number.NaN);
  requireShape(!Number.isNaN(date.getTime()), CODE, 'no date of the last update');
  return date.toISOString().slice(0, 10);
}

function readCode(row, mapCodes) {
  if (row.Area === WORLD_AREA) return WORLD_CODE;
  const iso3 = row['ISO 3 code'];
  return row['Area type'] === COUNTRY && mapCodes.has(iso3) ? iso3 : null;
}

function readCount(row) {
  const pace = PACES.get(row['Data frequency']);
  requireShape(pace !== undefined, CODE, `unknown frequency "${row['Data frequency']}"`);
  const text = row[pace.column];
  const count = Number(text);
  const isCount = text !== '' && Number.isFinite(count) && count >= 0;
  requireShape(isCount, CODE, `bad count "${text}" for ${row.Area} in ${row.Date}`);
  return { count, months: pace.months };
}

function sumYears(rows, years, mapCodes) {
  const totals = new Map();
  const seen = new Set();
  for (const row of rows) {
    const iso3 = readCode(row, mapCodes);
    const year = row.Date.slice(0, 4);
    if (iso3 === null || !years.includes(year)) continue;
    const key = `${iso3} ${row.Date} ${row.Drivetrain}`;
    requireShape(!seen.has(key), CODE, `two rows for ${key}`);
    seen.add(key);
    const { count, months } = readCount(row);
    if (!totals.has(iso3)) totals.set(iso3, new Map());
    const yearTotals = totals.get(iso3);
    const total = yearTotals.get(year) ?? { cars: 0, months: 0 };
    yearTotals.set(year, { cars: total.cars + count, months: total.months + months });
  }
  return totals;
}

function toShare(electric, all) {
  const isWholeYear = electric?.months === MONTHS_IN_YEAR && all?.months === MONTHS_IN_YEAR;
  if (!isWholeYear || all.cars === 0) return null;
  requireShape(electric.cars <= all.cars, CODE, 'more electric cars than cars');
  return Number(((electric.cars / all.cars) * 100).toFixed(DECIMALS));
}

export function readShares(text, years, mapCodes) {
  const rows = parseCsv(text);
  const sum = (drivetrain) =>
    sumYears(rows.filter((row) => row.Drivetrain === drivetrain), years, mapCodes);
  const electric = sum(ELECTRIC);
  const all = sum(ALL_CARS);
  const shares = [...all.keys()]
    .toSorted()
    .map((iso3) => [
      iso3,
      years.map((year) => toShare(electric.get(iso3)?.get(year), all.get(iso3).get(year))),
    ])
    .filter(([, row]) => row.some((share) => share !== null));
  requireShape(shares.some(([iso3]) => iso3 === WORLD_CODE), CODE, 'no world figure');
  requireShape(shares.length > 1, CODE, 'no countries');
  return Object.fromEntries(shares);
}

export function markEstimates(values, years) {
  const marked = [...FIRST_ESTIMATED_YEARS].filter(([iso3]) => values[iso3] !== undefined);
  return Object.fromEntries(
    marked.map(([iso3, first]) => [
      iso3,
      values[iso3]
        .map((share, index) => (share !== null && years[index] >= first ? '1' : '0'))
        .join(''),
    ]),
  );
}

export async function buildEmberSeries(years, mapCodes) {
  const response = await fetch(FILE_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${CODE}: HTTP ${response.status}`);
  const values = readShares(await response.text(), years, mapCodes);
  return [
    {
      code: CODE,
      name: NAME,
      source: 'ember',
      updated: readUpdated(response.headers.get('last-modified')),
      periods: years,
      values,
      estimates: markEstimates(values, years),
    },
  ];
}
