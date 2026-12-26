import { BIG_MAC_PRICE_SERIES_CODE, BIG_MACS_PER_GDP_SERIES_CODE } from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';

const FILE_URL =
  'https://raw.githubusercontent.com/TheEconomist/big-mac-data/master/output-data/big-mac-full-index.csv';
const COLUMNS = ['date', 'iso_a3', 'dollar_price'];
const EURO_AREA_CODE = 'EUZ';
const EURO_AREA_MEMBERS = new Map([
  ['AUT', 1999],
  ['BEL', 1999],
  ['DEU', 1999],
  ['ESP', 1999],
  ['FIN', 1999],
  ['FRA', 1999],
  ['IRL', 1999],
  ['ITA', 1999],
  ['LUX', 1999],
  ['NLD', 1999],
  ['PRT', 1999],
  ['GRC', 2001],
  ['SVN', 2007],
  ['CYP', 2008],
  ['MLT', 2008],
  ['SVK', 2009],
  ['EST', 2011],
  ['LVA', 2014],
  ['LTU', 2015],
  ['HRV', 2023],
  ['BGR', 2026],
]);
const PRICE_DECIMALS = 4;
const BURGER_DECIMALS = 2;
const TIMEOUT_MS = 90_000;

export const BIG_MAC_CODES = [BIG_MAC_PRICE_SERIES_CODE, BIG_MACS_PER_GDP_SERIES_CODE];

function roundTo(value, decimals) {
  return Number(value.toFixed(decimals));
}

async function download() {
  const response = await fetch(FILE_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${BIG_MAC_PRICE_SERIES_CODE}: HTTP ${response.status}`);
  return response.text();
}

function findLastEditions(rows, years) {
  const editions = years.map((year) => {
    const dates = rows.map(({ date }) => date).filter((date) => date.startsWith(`${year}-`));
    return dates.sort().at(-1);
  });
  const missing = years.filter((_, index) => editions[index] === undefined);
  requireShape(missing.length === 0, BIG_MAC_PRICE_SERIES_CODE, `no edition in ${missing}`);
  return editions;
}

function readPrice(prices, edition, iso3) {
  return prices.get(`${edition} ${iso3}`) ?? null;
}

export function readPrices(text, years, mapCodes) {
  const code = BIG_MAC_PRICE_SERIES_CODE;
  const rows = parseCsv(text);
  for (const column of COLUMNS) {
    requireShape(rows[0]?.[column] !== undefined, code, `no column "${column}"`);
  }
  const editions = findLastEditions(rows, years);
  const prices = new Map();
  for (const { date, iso_a3: iso3, dollar_price: figure } of rows) {
    if (!editions.includes(date) || figure === '') continue;
    const price = Number(figure);
    requireShape(Number.isFinite(price) && price > 0, code, `bad price "${figure}"`);
    prices.set(`${date} ${iso3}`, roundTo(price, PRICE_DECIMALS));
  }
  const hasEuroArea = editions.every((edition) => readPrice(prices, edition, EURO_AREA_CODE) !== null);
  requireShape(hasEuroArea, code, 'an edition without the euro area');

  const values = {};
  const euroArea = {};
  for (const iso3 of [...mapCodes].sort()) {
    const joined = EURO_AREA_MEMBERS.get(iso3) ?? Infinity;
    const own = editions.map((edition) => readPrice(prices, edition, iso3));
    const isShared = own.map((price, index) => price === null && Number(years[index]) >= joined);
    const row = own.map((price, index) =>
      isShared[index] ? readPrice(prices, editions[index], EURO_AREA_CODE) : price,
    );
    if (row.every((price) => price === null)) continue;
    values[iso3] = row;
    if (isShared.includes(true)) euroArea[iso3] = isShared.map(Number).join('');
  }
  return { edition: editions.at(-1), values, euroArea };
}

export function divideByPrice(gdpPerPerson, prices) {
  const rows = Object.entries(prices).map(([iso3, row]) => {
    const amounts = gdpPerPerson[iso3] ?? [];
    return [
      iso3,
      row.map((price, index) =>
        price === null || !amounts[index] ? null : roundTo(amounts[index] / price, BURGER_DECIMALS),
      ),
    ];
  });
  return Object.fromEntries(rows.filter(([, row]) => row.some((value) => value !== null)));
}

export async function buildBigMacSeries(years, mapCodes, gdpPerPerson) {
  const { edition, values, euroArea } = readPrices(await download(), years, mapCodes);
  const shared = { edition: edition.slice(0, 7), periods: years };
  const burgers = divideByPrice(gdpPerPerson.values, values);
  return [
    {
      code: BIG_MAC_PRICE_SERIES_CODE,
      name: 'Price of a Big Mac, US dollars',
      source: 'economist',
      ...shared,
      updated: edition,
      values,
      euroArea,
    },
    {
      code: BIG_MACS_PER_GDP_SERIES_CODE,
      name: `${gdpPerPerson.name}, divided by the price of a Big Mac`,
      source: 'economist-per-gdp',
      ...shared,
      updated: gdpPerPerson.updated,
      values: burgers,
      euroArea: Object.fromEntries(Object.entries(euroArea).filter(([iso3]) => iso3 in burgers)),
    },
  ];
}
