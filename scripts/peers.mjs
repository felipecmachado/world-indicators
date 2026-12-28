import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  GDP_PER_CAPITA_SERIES_CODE,
  GDP_SERIES_CODE,
  POPULATION_SERIES_CODE,
} from '../src/indicators/catalogue.ts';
import { LISTED_MEMBERS } from '../src/indicators/groupMembers.ts';
import { buildNeighbourIndex } from '../src/indicators/neighbours.ts';
import { buildPeers, readLatestFigures } from '../src/indicators/peerRule.ts';

const DATA_DIR = path.resolve(import.meta.dirname, '..', 'public', 'data');
const OUTPUT_FILE = path.join(DATA_DIR, 'peers.json');

async function readData(file) {
  return JSON.parse(await readFile(path.join(DATA_DIR, file), 'utf8'));
}

async function readFigures(code) {
  const { values } = await readData(path.join('indicators', `${code}.json`));
  return readLatestFigures(values);
}

export async function writePeers() {
  const topology = await readData('world.topo.json');
  const peers = buildPeers({
    countries: topology.objects.countries.geometries.map(({ properties }) => properties),
    neighbours: buildNeighbourIndex(topology),
    groups: LISTED_MEMBERS,
    income: await readFigures(GDP_PER_CAPITA_SERIES_CODE),
    population: await readFigures(POPULATION_SERIES_CODE),
    economy: await readFigures(GDP_SERIES_CODE),
  });
  const json = JSON.stringify(peers);
  await writeFile(OUTPUT_FILE, json);
  const kilobytes = (json.length / 1024).toFixed(1);
  console.log(`peers.json: ${Object.keys(peers).length} countries, ${kilobytes} kB`);
}
