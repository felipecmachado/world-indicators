import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..', '..', '..', '..');
const API_URL = 'https://api.worldbank.org/v2';
const HEADERS = { 'User-Agent': 'coverage-check' };
const MIN_MAP_SHARE = 0.6;
const MIN_SPARSE_COUNTRIES = 25;
const SPANS = [2, 3, 4, 6];
const BIG_ECONOMIES = [
  'USA', 'CHN', 'JPN', 'DEU', 'IND', 'GBR', 'FRA', 'ITA', 'BRA', 'CAN', 'RUS', 'KOR', 'AUS',
  'MEX', 'ESP', 'IDN', 'TUR', 'SAU', 'NLD', 'CHE', 'ARG', 'ZAF', 'NGA', 'EGY',
];

const readYear = (name) => {
  const script = fs.readFileSync(path.join(ROOT, 'scripts', 'build-indicator-data.mjs'), 'utf8');
  return Number(new RegExp(`const ${name} = (\\d{4})`).exec(script)[1]);
};

const readMapCountries = () => {
  const topology = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'world.topo.json'), 'utf8'));
  const { geometries } = Object.values(topology.objects)[0];
  return new Set(geometries.map(({ properties }) => properties.iso3).filter(Boolean));
};

const getJson = async (url) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await (await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(90000) })).json();
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};

const readLicence = async (code) => {
  const body = await getJson(`${API_URL}/sources/2/series/${code}/metadata?format=json`);
  const fields = body?.source?.[0]?.concept?.[0]?.variable?.[0]?.metatype ?? [];
  const get = (name) => (fields.find(({ id }) => id === name)?.value ?? 'not given').replace(/\s+/g, ' ');
  return { licence: get('License_Type'), licenceUrl: get('License_URL'), source: get('Source').slice(0, 300) };
};

const FIRST_YEAR = readYear('FIRST_YEAR');
const LAST_YEAR = readYear('LAST_YEAR');
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => String(FIRST_YEAR + index));
const mapCountries = readMapCountries();
const needed = Math.ceil(mapCountries.size * MIN_MAP_SHARE);

const report = async (code) => {
  const body = await getJson(`${API_URL}/country/all/indicator/${code}?format=json&per_page=20000&date=${FIRST_YEAR}:${LAST_YEAR}`);
  if (!Array.isArray(body) || !Array.isArray(body[1])) {
    console.log(`\n== ${code}: no data (${JSON.stringify(body).slice(0, 160)})`);
    return;
  }
  const [meta, rows] = body;
  const countriesByYear = Object.fromEntries(YEARS.map((year) => [year, new Set()]));
  const worldByYear = {};
  const latestByCountry = {};
  for (const { countryiso3code: iso3, date, value } of rows) {
    if (value === null || !countriesByYear[date]) continue;
    if (iso3 === 'WLD') worldByYear[date] = value;
    if (!mapCountries.has(iso3)) continue;
    countriesByYear[date].add(iso3);
    if (!latestByCountry[iso3] || date > latestByCountry[iso3]) latestByCountry[iso3] = date;
  }
  const { licence, licenceUrl, source } = await readLicence(code);
  const coveredYears = YEARS.filter((year) => countriesByYear[year].size >= needed);
  const newestYear = YEARS.findLast((year) => countriesByYear[year].size >= MIN_SPARSE_COUNTRIES);
  const worldYears = YEARS.filter((year) => worldByYear[year] !== undefined);
  const countries = Object.keys(latestByCountry);

  console.log(`\n== ${code} | ${rows[0].indicator.value} | updated ${meta.lastupdated}`);
  console.log(`licence: ${licence} | ${licenceUrl}`);
  console.log(`source: ${source}`);
  console.log(`countries per year: ${YEARS.map((year) => `${year.slice(2)}:${countriesByYear[year].size}`).join(' ')}`);
  console.log(`years with at least ${needed} of the map's ${mapCountries.size} countries: ${coveredYears.length ? `${coveredYears[0]} to ${coveredYears.at(-1)} (${coveredYears.length})` : 'none'}`);
  console.log(`world figure: ${worldYears.length ? `${worldYears[0]} to ${worldYears.at(-1)}, latest ${Number(worldByYear[worldYears.at(-1)]).toPrecision(4)}` : 'none'}`);
  if (newestYear) {
    for (const span of SPANS) {
      const from = Number(newestYear) - span + 1;
      console.log(`  sparse, span ${span} up to ${newestYear}: ${countries.filter((iso3) => Number(latestByCountry[iso3]) >= from).length} countries`);
    }
  }
  console.log(`countries with any figure: ${countries.length}; big economies without one: ${BIG_ECONOMIES.filter((iso3) => !latestByCountry[iso3]).join(', ') || 'none'}`);
  console.log(`big economies, latest year: ${BIG_ECONOMIES.filter((iso3) => latestByCountry[iso3]).map((iso3) => `${iso3} ${latestByCountry[iso3]}`).join(', ')}`);
};

const codes = process.argv.slice(2);
if (codes.length === 0) {
  console.log('Usage: node world-bank-coverage.mjs <World Bank code> [more codes]');
  process.exit(1);
}
for (const code of codes) {
  try {
    await report(code);
  } catch (error) {
    console.log(`\n== ${code}: failed (${error.message})`);
    process.exitCode = 1;
  }
}
