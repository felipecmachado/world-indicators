import {
  BEEF_SERIES_CODE,
  COFFEE_SERIES_CODE,
  MEDIAN_AGE_SERIES_CODE,
  RICE_SERIES_CODE,
  SOYBEAN_SERIES_CODE,
  TEMPERATURE_AGAINST_AVERAGE_SERIES_CODE,
  TEMPERATURE_SERIES_CODE,
  WHEAT_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';

const CHARTS_URL = 'https://ourworldindata.org/grapher';
const QUERY = 'v=1&csvType=full&useColumnShortNames=true';
const MEDIAN_AGE_CHART = {
  code: MEDIAN_AGE_SERIES_CODE,
  source: 'un-population',
  slug: 'median-age',
  column: 'median_age__sex_all__age_all__variant_estimates',
};
const FARM_CHARTS = [
  {
    code: WHEAT_SERIES_CODE,
    source: 'fao',
    slug: 'wheat-production',
    column: 'wheat__00000015__production__005510__tonnes',
  },
  {
    code: RICE_SERIES_CODE,
    source: 'fao',
    slug: 'rice-production',
    column: 'rice__00000027__production__005510__tonnes',
  },
  {
    code: SOYBEAN_SERIES_CODE,
    source: 'fao',
    slug: 'soybean-production',
    column: 'soybeans__00000236__production__005510__tonnes',
  },
  {
    code: COFFEE_SERIES_CODE,
    source: 'fao',
    slug: 'coffee-bean-production',
    column: 'coffee__green__00000656__production__005510__tonnes',
  },
  {
    code: BEEF_SERIES_CODE,
    source: 'fao',
    slug: 'beef-and-buffalo-meat-production-tonnes',
    column: 'meat__beef_and_buffalo__00001806__production__005510__tonnes',
  },
];
const TEMPERATURE_CHARTS = [
  {
    code: TEMPERATURE_SERIES_CODE,
    source: 'copernicus',
    slug: 'average-annual-surface-temperature',
    column: 'temperature_2m',
    allowsNegative: true,
  },
  {
    code: TEMPERATURE_AGAINST_AVERAGE_SERIES_CODE,
    source: 'copernicus',
    slug: 'annual-temperature-anomalies',
    column: 'temperature_anomaly',
    allowsNegative: true,
  },
];
const WORLD_CODE = 'WLD';
const TIMEOUT_MS = 90_000;
const MAP_CODES = new Map([
  ['OWID_WRL', WORLD_CODE],
  ['OWID_KOS', 'XKX'],
]);

export const OUR_WORLD_IN_DATA_CODES = [
  MEDIAN_AGE_CHART,
  ...FARM_CHARTS,
  ...TEMPERATURE_CHARTS,
].map(({ code }) => code);

async function download({ code, slug }, extension) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${CHARTS_URL}/${slug}.${extension}?${QUERY}`, { signal });
  if (!response.ok) throw new Error(`${code}: HTTP ${response.status}`);
  return response.text();
}

function readMetadata({ code, column }, text) {
  const details = JSON.parse(text).columns?.[column];
  const isDated = /^\d{4}-\d{2}-\d{2}$/.test(details?.lastUpdated);
  requireShape(typeof details?.titleLong === 'string', code, 'no series name');
  requireShape(isDated, code, 'bad "lastUpdated"');
  return { name: details.titleLong, updated: details.lastUpdated };
}

function sortByCode(values) {
  return Object.fromEntries([...values].sort(([a], [b]) => (a < b ? -1 : 1)));
}

export function readColumn({ code, column, allowsNegative = false }, text, years, mapCodes) {
  const rows = parseCsv(text);
  requireShape(rows[0]?.[column] !== undefined, code, `no column "${column}"`);
  const values = new Map();
  for (const { code: entity, year, [column]: figure } of rows) {
    const iso3 = MAP_CODES.get(entity) ?? entity;
    if (figure === '' || !years.includes(year)) continue;
    if (!(mapCodes.has(iso3) || iso3 === WORLD_CODE)) continue;
    const value = Number(figure);
    const isAllowed = Number.isFinite(value) && (value >= 0 || allowsNegative);
    requireShape(isAllowed, code, `bad value "${figure}"`);
    if (!values.has(iso3)) values.set(iso3, years.map(() => null));
    values.get(iso3)[years.indexOf(year)] = value;
  }
  requireShape(values.has(WORLD_CODE), code, 'no world aggregate');
  requireShape(values.size > 1, code, 'no countries');
  return sortByCode(values);
}

export function fillNonProducers(allValues, years) {
  const countries = new Set(allValues.flatMap(Object.keys));
  const isCovered = (iso3, index) =>
    allValues.some((values) => (values[iso3]?.[index] ?? null) !== null);
  return allValues.map((values) => {
    const absent = [...countries].filter((iso3) => values[iso3] === undefined);
    const rows = absent.map((iso3) => [
      iso3,
      years.map((_, index) => (isCovered(iso3, index) ? 0 : null)),
    ]);
    return sortByCode([...Object.entries(values), ...rows]);
  });
}

async function buildChart(chart, years, mapCodes) {
  const { code, source } = chart;
  const { name, updated } = readMetadata(chart, await download(chart, 'metadata.json'));
  const values = readColumn(chart, await download(chart, 'csv'), years, mapCodes);
  return { code, name, source, updated, periods: years, values };
}

async function buildFarmSeries(years, mapCodes) {
  const allSeries = await Promise.all(
    FARM_CHARTS.map((chart) => buildChart(chart, years, mapCodes)),
  );
  const filled = fillNonProducers(allSeries.map(({ values }) => values), years);
  return allSeries.map((series, index) => ({ ...series, values: filled[index] }));
}

export async function buildOurWorldInDataSeries(years, mapCodes) {
  return [
    await buildChart(MEDIAN_AGE_CHART, years, mapCodes),
    ...(await buildFarmSeries(years, mapCodes)),
    ...(await Promise.all(
      TEMPERATURE_CHARTS.map((chart) => buildChart(chart, years, mapCodes)),
    )),
  ];
}
