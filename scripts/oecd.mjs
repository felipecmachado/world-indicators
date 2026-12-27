import {
  HEALTH_COVERAGE_SERIES_CODE,
  HOUSE_PRICES_TO_INCOME_SERIES_CODE,
  PENSION_SPENDING_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';

const API_URL = 'https://sdmx.oecd.org/public/rest';
const TABLES = [
  {
    code: PENSION_SPENDING_SERIES_CODE,
    name: 'Public social expenditure on old age, cash benefits (% of GDP)',
    source: 'oecd-social-spending',
    agency: 'OECD.ELS.SPD',
    flow: 'DSD_SOCX_AGG@DF_SOCX_AGG',
    version: '1.0',
    key: {
      FREQ: 'A',
      MEASURE: 'SOCX',
      UNIT_MEASURE: 'PT_B1GQ',
      EXPEND_SOURCE: 'ES10',
      SPENDING_TYPE: 'C',
      PROGRAMME_TYPE: 'TP11',
      PRICE_BASE: '_Z',
    },
  },
  {
    code: HEALTH_COVERAGE_SERIES_CODE,
    name: 'Government/compulsory health insurance coverage (% of population)',
    source: 'oecd-health',
    agency: 'OECD.ELS.HD',
    flow: 'DSD_HEALTH_PROT@DF_HEALTH_PROT',
    version: '1.1',
    key: {
      FREQ: 'A',
      MEASURE: 'HIC',
      UNIT_MEASURE: 'PT_POP',
      INSURANCE_TYPE: 'COVGCMED',
    },
  },
  {
    code: HOUSE_PRICES_TO_INCOME_SERIES_CODE,
    name: 'House price-to-income ratio (index, 2015 = 100)',
    source: 'oecd-house-prices',
    agency: 'OECD.ECO.MPD',
    flow: 'DSD_AN_HOUSE_PRICES@DF_HOUSE_PRICES',
    version: '1.0',
    key: {
      FREQ: 'A',
      MEASURE: 'HPI_YDH',
      UNIT_MEASURE: 'IX',
    },
  },
];
const STATUS_COLUMNS = ['OBS_STATUS', 'OBS_STATUS2', 'OBS_STATUS3', 'OBS_STATUS4'];
const ESTIMATED = 'E';
const PROVISIONAL = 'P';
const IMPUTED = 'I';
const SERIES_BREAK = 'B';
const DECIMALS = 4;
const TIMEOUT_MS = 90_000;

export const OECD_CODES = TABLES.map(({ code }) => code);

async function download(code, resource) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${API_URL}/${resource}`, { signal });
  if (!response.ok) throw new Error(`${code}: HTTP ${response.status}`);
  return response.text();
}

export function readUpdated({ code, flow }, text) {
  const constraint = text.split('<structure:ContentConstraint ').find((part) =>
    part.startsWith(`id="CR_A_${flow}"`),
  );
  const [, updated] = /^[^>]*validFrom="(\d{4}-\d{2}-\d{2})T/.exec(constraint ?? '') ?? [];
  requireShape(updated !== undefined, code, 'no date of the last update');
  return updated;
}

function readFlags(row) {
  return STATUS_COLUMNS.flatMap((column) => row[column] || []);
}

function toMarks(flagsByYear, marked) {
  return flagsByYear
    .map((flags) => (flags.some((flag) => marked.includes(flag)) ? '1' : '0'))
    .join('');
}

export function readTable({ code, key }, text, years, mapCodes) {
  const rows = parseCsv(text);
  requireShape(rows.length > 0, code, 'no rows');
  const values = {};
  const flags = {};
  const known = rows
    .filter((row) => row.OBS_VALUE !== '' && years.includes(row.TIME_PERIOD))
    .toSorted((a, b) => (a.REF_AREA < b.REF_AREA ? -1 : 1));
  for (const row of known) {
    const isAsked = Object.entries(key).every(([column, wanted]) => row[column] === wanted);
    const value = Number(row.OBS_VALUE);
    requireShape(isAsked, code, 'row of another series');
    requireShape(Number.isFinite(value) && value >= 0, code, `bad value "${row.OBS_VALUE}"`);
    if (!mapCodes.has(row.REF_AREA)) continue;
    const index = years.indexOf(row.TIME_PERIOD);
    values[row.REF_AREA] ??= years.map(() => null);
    flags[row.REF_AREA] ??= years.map(() => []);
    requireShape(values[row.REF_AREA][index] === null, code, 'two figures for one year');
    values[row.REF_AREA][index] = Number(value.toFixed(DECIMALS));
    flags[row.REF_AREA][index] = readFlags(row);
  }
  requireShape(Object.keys(values).length > 0, code, 'no countries');
  const mark = (marked) =>
    Object.fromEntries(
      Object.entries(flags)
        .map(([iso3, flagsByYear]) => [iso3, toMarks(flagsByYear, marked)])
        .filter(([, marks]) => marks.includes('1')),
    );
  return {
    values,
    estimates: mark([ESTIMATED, PROVISIONAL, IMPUTED]),
    breaks: mark([SERIES_BREAK]),
  };
}

async function buildTable(table, years, mapCodes) {
  const { code, name, source, agency, flow, version, key } = table;
  const filter = ['', ...Object.values(key)].join('.');
  const options = 'dimensionAtObservation=AllDimensions&format=csvfile';
  const data = await download(
    code,
    `data/${agency},${flow},${version}/${filter}?startPeriod=${years[0]}&${options}`,
  );
  const constraint = await download(code, `contentconstraint/${agency}/CR_A_${flow}/${version}`);
  return {
    code,
    name,
    source,
    updated: readUpdated(table, constraint),
    periods: years,
    ...readTable(table, data, years, mapCodes),
  };
}

export async function buildOecdSeries(years, mapCodes) {
  const allSeries = [];
  for (const table of TABLES) allSeries.push(await buildTable(table, years, mapCodes));
  return allSeries;
}
