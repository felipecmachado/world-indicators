import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runnerImport } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const SERIES_DIR = path.join(DATA_DIR, 'indicators');
const OUTPUT_FILE = path.join(ROOT, 'src', 'indicators', 'latestPeriods.json');

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

async function importSource(file) {
  const { module } = await runnerImport(path.join(ROOT, 'src', file), {
    root: ROOT,
    configFile: false,
    logLevel: 'error',
  });
  return module;
}

async function readAllSeries() {
  const { parseSeries } = await importSource('indicators/parseSeries.ts');
  const files = await readdir(SERIES_DIR);
  const allSeries = await Promise.all(
    files.map(async (file) => {
      const series = parseSeries(await readJson(path.join(SERIES_DIR, file)));
      if (series === null) throw new Error(`${file} is not a series`);
      return series;
    }),
  );
  return new Map(allSeries.map((series) => [series.code, series]));
}

export async function writeLatestPeriods() {
  const { createDataBuilder } = await importSource('app/atlasData.ts');
  const topology = await readJson(path.join(DATA_DIR, 'world.topo.json'));
  const { spans } = createDataBuilder(topology)(await readAllSeries());
  const periods = Object.fromEntries([...spans].map(([id, { to }]) => [id, to]));
  await writeFile(OUTPUT_FILE, `${JSON.stringify(periods, null, 2)}\n`);
  console.log(`latestPeriods.json: ${spans.size} indicators`);
}
