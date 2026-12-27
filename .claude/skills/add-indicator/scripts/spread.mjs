import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..', '..', '..', '..');
const MIN_MAP_SHARE = 0.6;
const MIN_SPARSE_COUNTRIES = 25;
const WINDOWS = [1, 3, 5, 10];
const SPARSE_TOLERANCE = { 1: 0, 3: 1, 5: 1, 10: 2 };
const LEVEL_QUANTILES = [5, 17, 33, 50, 67, 83, 95];
const CHANGE_QUANTILES = [5, 10, 25, 50, 75, 90, 95];
const SIZE_QUANTILES = [30, 40, 65, 85, 95];

const readJson = (...parts) => JSON.parse(fs.readFileSync(path.join(ROOT, ...parts), 'utf8'));

const readMapCountries = () => {
  const { geometries } = Object.values(readJson('public', 'data', 'world.topo.json').objects)[0];
  return new Set(geometries.map(({ properties }) => properties.iso3).filter(Boolean));
};

const round = (value) => Number(value.toPrecision(3));

const quantile = (sorted, percent) => {
  const position = ((sorted.length - 1) * percent) / 100;
  const below = Math.floor(position);
  const above = Math.ceil(position);
  return sorted[below] + (sorted[above] - sorted[below]) * (position - below);
};

const describe = (values, percents) => {
  const sorted = values.toSorted((a, b) => a - b);
  return percents.map((percent) => `${percent}%: ${round(quantile(sorted, percent))}`).join('  ');
};

const [code, ...options] = process.argv.slice(2);
if (!code) {
  console.log('Usage: node spread.mjs <series code> [--span <years>]   (the code is the file name in public/data/indicators)');
  process.exit(1);
}
const spanIndex = options.indexOf('--span');
const span = spanIndex === -1 ? 1 : Number(options[spanIndex + 1]);
const isSparse = spanIndex !== -1;

const series = readJson('public', 'data', 'indicators', `${code}.json`);
if (series.periods.some((period) => period.includes('-'))) {
  console.log('This series is not yearly: the script only reads years.');
  process.exit(1);
}
const mapCountries = readMapCountries();
const years = series.periods.map(Number);
const countries = Object.keys(series.values).filter((iso3) => mapCountries.has(iso3));
const valueAt = (iso3, year) => series.values[iso3][years.indexOf(year)] ?? null;
const countAt = (year) => countries.filter((iso3) => valueAt(iso3, year) !== null).length;

const needed = isSparse ? MIN_SPARSE_COUNTRIES : Math.ceil(mapCountries.size * MIN_MAP_SHARE);
const latestYear = years.findLast((year) => countAt(year) >= needed);
if (latestYear === undefined) {
  console.log(`No year has ${needed} countries. For a series that is not measured every year, pass --span <years>.`);
  process.exit(1);
}

const readLatest = (iso3) => {
  for (let year = latestYear; year > latestYear - span; year -= 1) {
    const value = valueAt(iso3, year);
    if (value !== null) return { value, year };
  }
  return null;
};

const readBase = (iso3, target, tolerance) => {
  for (let distance = 0; distance <= tolerance; distance += 1) {
    for (const year of distance === 0 ? [target] : [target - distance, target + distance]) {
      const value = valueAt(iso3, year);
      if (value !== null) return value;
    }
  }
  return null;
};

const latest = countries.map((iso3) => ({ iso3, figure: readLatest(iso3) })).filter(({ figure }) => figure !== null);
const levels = latest.map(({ figure }) => figure.value);

console.log(`${code}: ${series.name}`);
console.log(`Latest view: ${latestYear}${isSparse ? `, each country's latest figure in ${span} year${span === 1 ? '' : 's'}` : ''}, ${latest.length} countries.`);
console.log(`\nLevel, lowest ${round(Math.min(...levels))}, highest ${round(Math.max(...levels))}`);
console.log(`  ${describe(levels, LEVEL_QUANTILES)}`);
console.log('  Five thresholds near 17%, 33%, 50%, 67% and 83% give six bands of the same size.');

for (const window of WINDOWS) {
  const tolerance = isSparse ? SPARSE_TOLERANCE[window] : 0;
  const pairs = latest
    .map(({ iso3, figure }) => ({ value: figure.value, base: readBase(iso3, figure.year - window, tolerance) }))
    .filter(({ base }) => base !== null);
  if (pairs.length === 0) {
    console.log(`\nChange over ${window} year${window === 1 ? '' : 's'}: no country has both years.`);
    continue;
  }
  const differences = pairs.map(({ value, base }) => value - base);
  const percents = pairs.filter(({ base }) => base !== 0).map(({ value, base }) => ((value - base) / Math.abs(base)) * 100);
  const still = differences.filter((difference) => difference === 0).length;
  console.log(`\nChange over ${window} year${window === 1 ? '' : 's'}, ${pairs.length} countries, ${still} with no change at all`);
  console.log(`  in its own unit:  ${describe(differences, CHANGE_QUANTILES)}`);
  console.log(`    size:           ${describe(differences.map(Math.abs), SIZE_QUANTILES)}`);
  if (percents.length > 0) {
    console.log(`  in percent:       ${describe(percents, CHANGE_QUANTILES)}`);
    console.log(`    size:           ${describe(percents.map(Math.abs), SIZE_QUANTILES)}`);
  }
}
console.log('\nFor mirror(a, b, c): keep a at or below the 40% size, so the middle band holds under 40% of the countries; b and c near the 65% and 85% sizes.');
