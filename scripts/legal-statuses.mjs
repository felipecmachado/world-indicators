import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANNABIS_SERIES_CODE,
  INDICATORS,
  SAME_SEX_MARRIAGE_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { parseCsv, requireShape } from './downloads.mjs';

const TABLES_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'legal-status');
const STATUS_LETTERS = { L: 'legal', P: 'parts', U: 'unions', N: 'not-legal' };
const DEFAULT_STATUS = 'not-legal';
const TERRITORIES_WITHOUT_EARLY_DATA = ['NCL', 'PYF', 'WLF', 'SPM', 'MAF', 'BLM'];

export const LEGAL_STATUS_CODES = [SAME_SEX_MARRIAGE_SERIES_CODE, CANNABIS_SERIES_CODE];

function getStatuses(code) {
  return INDICATORS.find(({ seriesCode }) => seriesCode === code).statuses;
}

function getPosition(code, status) {
  const position = getStatuses(code).indexOf(status);
  requireShape(position >= 0, code, `unknown status "${status}"`);
  return position;
}

function sortByCode(values) {
  return Object.fromEntries([...values].sort(([a], [b]) => (a < b ? -1 : 1)));
}

export function applyRows(code, rows, years, values) {
  for (const { iso3, category, first_year: first, last_year: last } of rows) {
    const row = values.get(iso3);
    requireShape(row !== undefined, code, `"${iso3}" is not on the map`);
    requireShape(years.includes(first), code, `bad first year "${first}" for ${iso3}`);
    requireShape(last === '' || last >= first, code, `bad last year "${last}" for ${iso3}`);
    const position = getPosition(code, category);
    years.forEach((year, index) => {
      if (year >= first && (last === '' || year <= last)) row[index] = position;
    });
  }
}

export function readMarriage(countries, territories, years, mapCodes) {
  const code = SAME_SEX_MARRIAGE_SERIES_CODE;
  const values = new Map();
  for (const { iso3, status_2000_2025: letters } of countries) {
    requireShape(mapCodes.has(iso3), code, `"${iso3}" is not on the map`);
    requireShape(letters.length === years.length, code, `${letters.length} years for ${iso3}`);
    values.set(iso3, [...letters].map((letter) => getPosition(code, STATUS_LETTERS[letter])));
  }
  for (const { iso3 } of territories) {
    requireShape(mapCodes.has(iso3), code, `"${iso3}" is not on the map`);
    const isUnknown = TERRITORIES_WITHOUT_EARLY_DATA.includes(iso3);
    const before = isUnknown ? null : getPosition(code, DEFAULT_STATUS);
    values.set(iso3, years.map(() => before));
  }
  applyRows(code, territories, years, values);
  return sortByCode(values);
}

export function readCannabis(rows, years, mapCodes) {
  const code = CANNABIS_SERIES_CODE;
  const position = getPosition(code, DEFAULT_STATUS);
  const values = new Map([...mapCodes].map((iso3) => [iso3, years.map(() => position)]));
  applyRows(code, rows, years, values);
  return sortByCode(values);
}

async function readTable(name) {
  return parseCsv(await readFile(path.join(TABLES_DIR, name), 'utf8'));
}

export async function buildLegalStatusSeries(years, mapCodes) {
  const countries = await readTable('same-sex-marriage.csv');
  const territories = await readTable('same-sex-marriage-territories.csv');
  const cannabis = await readTable('cannabis.csv');
  return [
    {
      code: SAME_SEX_MARRIAGE_SERIES_CODE,
      name: 'Legal status of same-sex marriage on 31 December',
      source: 'velasco',
      updated: '2026-12-18',
      periods: years,
      values: readMarriage(countries, territories, years, mapCodes),
    },
    {
      code: CANNABIS_SERIES_CODE,
      name: 'Legal status of cannabis for adult use on 31 December',
      source: 'compiled-laws',
      updated: '2026-12-27',
      periods: years,
      values: readCannabis(cannabis, years, mapCodes),
    },
  ];
}
