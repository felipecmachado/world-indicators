import { createReadStream } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { parseCsv, requireShape } from './downloads.mjs';

const FIRST_YEAR = 2000;
const LAST_YEAR = 2025;
const MARRIAGE = 'Marriage Equality';
const UNIONS = 'Civil Unions';
const LEGAL_FROM = { MEX: 2022, GBR: 2020 };
const LEGAL_IN_PARTS = {
  MEX: [2010, 2021],
  GBR: [2014, 2019],
  USA: [2004, 2014],
  CAN: [2003, 2004],
};
const UNREGISTERED_UNTIL = { ISR: 2025, PRT: 2009, HRV: 2013, HUN: 2008, CAN: 2002 };
const COLUMNS = [
  'iso3',
  'country',
  'unions_first',
  'unions_last',
  'parts_first',
  'parts_last',
  'legal_first',
  'legal_last',
  'regional_unions_first',
  'regional_unions_last',
  'cohabitation_first',
  'cohabitation_last',
  'status_2000_2025',
  'note',
];

function readYear(text) {
  return text === '' ? null : Math.trunc(Number(text));
}

function getSpan(years) {
  return years.length === 0 ? null : [Math.min(...years), Math.max(...years)];
}

function includesYear(span, year) {
  return span !== null && span[0] <= year && year <= span[1];
}

function clip(span) {
  if (span === null || span[1] < FIRST_YEAR) return ['', ''];
  return [Math.max(span[0], FIRST_YEAR), span[1] >= LAST_YEAR ? '' : span[1]];
}

function getStart({ year, implemented }) {
  return Math.max(year, implemented ?? 0);
}

function readUnions(iso3, unions, lastYear) {
  const whole = unions.filter(({ share }) => share >= 1);
  if (whole.length === 0) return { unions: null, unregistered: null, notes: [] };
  const start = getStart(whole[0]);
  const end = Math.min(Math.max(...whole.map(({ year }) => year)), lastYear);
  const unregisteredUntil = UNREGISTERED_UNTIL[iso3];
  const first = unregisteredUntil === undefined ? start : unregisteredUntil + 1;
  return {
    unions: end >= first ? [first, end] : null,
    unregistered:
      unregisteredUntil === undefined ? null : [start, Math.min(unregisteredUntil, end)],
    notes: [
      ...(unregisteredUntil === undefined ? [] : ['cohabitation recognition not counted']),
      ...(whole[0].implemented === null
        ? ['no union implementation year, adoption year used']
        : []),
    ],
  };
}

export function readCountry({ iso3, country, laws }) {
  const marriages = laws.filter(({ law }) => law === MARRIAGE);
  const recognised = laws.filter(({ law }) => law === UNIONS);
  const everywhere = marriages.find(({ share }) => share >= 1);
  const legalFrom = LEGAL_FROM[iso3] ?? (everywhere ? getStart(everywhere) : null);
  const somewhere = marriages.filter(({ share }) => share < 1).map(({ year }) => year);
  const inParts = LEGAL_IN_PARTS[iso3] ?? getSpan(somewhere);
  const parts =
    inParts === null || legalFrom === null ? inParts : [inParts[0], legalFrom - 1];
  const lastUnionYear = Math.min((legalFrom ?? Infinity) - 1, (parts?.[0] ?? Infinity) - 1);
  const { unions, unregistered, notes } = readUnions(iso3, recognised, lastUnionYear);
  const regional = recognised.filter(({ share }) => share < 1).map(({ year }) => year);
  const isOverridden = iso3 in LEGAL_FROM || iso3 in LEGAL_IN_PARTS;
  const statuses = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => {
    const year = FIRST_YEAR + index;
    if (legalFrom !== null && year >= legalFrom) return 'L';
    if (includesYear(parts, year)) return 'P';
    return includesYear(unions, year) ? 'U' : 'N';
  });
  return [
    iso3,
    country,
    ...clip(unions),
    ...clip(parts),
    legalFrom ?? '',
    '',
    ...clip(getSpan(regional)),
    ...clip(unregistered),
    statuses.join(''),
    [...(isOverridden ? ['effective years overridden'] : []), ...notes].join('; '),
  ];
}

async function* readRecords(file) {
  let record = '';
  for await (const line of createInterface({ input: createReadStream(file), crlfDelay: Infinity })) {
    record = record === '' ? line : `${record}\n${line}`;
    if (record.split('"').length % 2 === 0) continue;
    yield record;
    record = '';
  }
}

async function readCountries(file) {
  const countries = new Map();
  let header = null;
  for await (const record of readRecords(file)) {
    if (header === null) {
      header = record.replace(/^\uFEFF/, '');
      continue;
    }
    if (!record.includes(MARRIAGE) && !record.includes(UNIONS)) continue;
    const [row] = parseCsv(`${header}\n${record}`);
    const { ISO: iso3, Country: country, Law: law, Status: status, Proportion: share } = row;
    if (law !== MARRIAGE && law !== UNIONS) continue;
    if (!countries.has(iso3)) countries.set(iso3, { iso3, country, laws: [] });
    if (status !== 'Legal' || !(Number(share) > 0)) continue;
    countries.get(iso3).laws.push({
      law,
      year: Number(row.Year),
      share: Number(share),
      implemented: readYear(row.Year_National_Implementation),
    });
  }
  requireShape(countries.size > 0, file, 'no marriage laws');
  return [...countries.values()].sort((a, b) => (a.iso3 < b.iso3 ? -1 : 1));
}

function formatField(value) {
  const text = `${value}`;
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

async function extract(input, output) {
  const rows = (await readCountries(input)).map(readCountry);
  const lines = [COLUMNS, ...rows].map((row) => row.map(formatField).join(','));
  await writeFile(output, `${lines.join('\n')}\n`);
  console.log(`${rows.length} countries`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) {
    throw new Error('Usage: node scripts/extract-marriage-laws.mjs <LGBTI_Policy_Data_Long.csv> <output.csv>');
  }
  await extract(input, output);
}
