import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  COAL_SERIES_CODE,
  ELECTRICITY_SERIES_CODE,
  GAS_SERIES_CODE,
  OIL_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { requireShape } from './downloads.mjs';
import { readZipEntry } from './zip.mjs';

const BULK_URL = 'https://www.eia.gov/opendata/bulk/INTL.zip';
const BULK_FILE = 'INTL.txt';
const LABEL = 'EIA international data';
const TIMEOUT_SECONDS = 300;
const MAX_DOWNLOAD_BYTES = 256 * 1024 * 1024;
const OUTPUT_SLICES = [
  { code: OIL_SERIES_CODE, geoset: 'INTL.57-1-TBPD.A', units: 'thousand barrels per day' },
  { code: GAS_SERIES_CODE, geoset: 'INTL.26-1-BCM.A', units: 'billion cubic meters' },
  { code: COAL_SERIES_CODE, geoset: 'INTL.7-1-MT.A', units: '1000 metric tons' },
];
const ELECTRICITY_SLICE = {
  code: ELECTRICITY_SERIES_CODE,
  geoset: 'INTL.2-12-BKWH.A',
  units: 'billion kilowatthours',
};
const SLICES = [...OUTPUT_SLICES, ELECTRICITY_SLICE];
const GEOSET = /"geoset_id":"([^"]+)"/;
const KWH_PER_BILLION = 1e9;
const OUTPUT_DECIMALS = 6;
const PER_PERSON_DECIMALS = 2;
const WORLD_CODE = 'WLD';
const MAP_CODES = new Map([['XKS', 'XKX']]);

export const EIA_CODES = SLICES.map(({ code }) => code);

const run = promisify(execFile);

async function downloadBulkFile() {
  const args = ['--fail', '--silent', '--show-error', '--location'];
  const limits = ['--max-time', `${TIMEOUT_SECONDS}`];
  try {
    const { stdout } = await run('curl', [...args, ...limits, BULK_URL], {
      encoding: 'buffer',
      maxBuffer: MAX_DOWNLOAD_BYTES,
    });
    return stdout;
  } catch (cause) {
    const problem =
      cause.code === 'ENOENT'
        ? 'curl is not installed. The EIA server refuses the requests of Node, so this file needs it'
        : `curl could not download ${BULK_URL}: ${cause.stderr?.toString().trim() || cause.message}`;
    throw new Error(`${LABEL}: ${problem}`, { cause });
  }
}

function roundTo(value, decimals) {
  return Number(value.toFixed(decimals));
}

function readRow({ code }, { data }, years) {
  requireShape(Array.isArray(data), code, 'series without data');
  const row = years.map(() => null);
  for (const [year, value] of data) {
    const index = years.indexOf(year);
    if (index === -1 || typeof value !== 'number') continue;
    requireShape(value >= 0, code, `negative value ${value}`);
    row[index] = roundTo(value, OUTPUT_DECIMALS);
  }
  return row;
}

function sortByCode(values) {
  return Object.fromEntries([...values].sort(([a], [b]) => (a < b ? -1 : 1)));
}

export function readGeosets(text, years, mapCodes) {
  const found = new Map(
    SLICES.map((slice) => [slice.geoset, { slice, name: null, updated: '', values: new Map() }]),
  );
  for (const line of text.split('\n')) {
    const geoset = found.get(GEOSET.exec(line)?.[1]);
    if (geoset === undefined) continue;
    const { slice, values } = geoset;
    const entry = JSON.parse(line);
    requireShape(entry.units === slice.units, slice.code, `unexpected unit "${entry.units}"`);
    if (entry.series_id === undefined) {
      geoset.name = entry.name;
      continue;
    }
    const iso3 = MAP_CODES.get(entry.geography) ?? entry.geography;
    if (!(mapCodes.has(iso3) || iso3 === WORLD_CODE)) continue;
    const row = readRow(slice, entry, years);
    if (row.every((value) => value === null)) continue;
    values.set(iso3, row);
    const updated = entry.last_updated.slice(0, 10);
    if (updated > geoset.updated) geoset.updated = updated;
  }
  return [...found.values()].map(({ slice: { code }, name, updated, values }) => {
    requireShape(typeof name === 'string', code, 'no series name');
    requireShape(/^\d{4}-\d{2}-\d{2}$/.test(updated), code, 'bad "last_updated"');
    const world = values.get(WORLD_CODE);
    requireShape(world?.every((value) => value > 0), code, 'no world total');
    requireShape(values.size > 1, code, 'no countries');
    return { code, name, updated, values: sortByCode(values) };
  });
}

export function dividePerPerson(values, population) {
  const rows = Object.entries(values).map(([iso3, row]) => {
    const people = population[iso3] ?? [];
    return [
      iso3,
      row.map((value, index) =>
        value === null || !people[index]
          ? null
          : roundTo((value * KWH_PER_BILLION) / people[index], PER_PERSON_DECIMALS),
      ),
    ];
  });
  return Object.fromEntries(rows.filter(([, row]) => row.some((value) => value !== null)));
}

export async function buildEiaSeries(years, mapCodes, population) {
  const { text, month } = readZipEntry(await downloadBulkFile(), BULK_FILE, LABEL);
  return readGeosets(text, years, mapCodes).map(({ code, name, updated, values }) => {
    const isPerPerson = code === ELECTRICITY_SERIES_CODE;
    return {
      code,
      name: isPerPerson ? `${name}, per person` : name,
      source: isPerPerson ? 'eia-per-person' : 'eia',
      edition: month,
      updated,
      periods: years,
      values: isPerPerson ? dividePerPerson(values, population.values) : values,
    };
  });
}
