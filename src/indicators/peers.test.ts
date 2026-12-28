import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldTopology } from '../data/types';
import { getMessages } from '../i18n';
import {
  GDP_PER_CAPITA_SERIES_CODE,
  GDP_SERIES_CODE,
  POPULATION_SERIES_CODE,
} from './catalogue';
import { LISTED_MEMBERS } from './groupMembers';
import { buildNeighbourIndex } from './neighbours';
import { buildPeers, readLatestFigures, type PeerRequest } from './peerRule';
import {
  listPeerGroups,
  listPeers,
  listPlainLists,
  pickPeerList,
  type CountryPeers,
  type PeerListId,
  type PeersByCode,
} from './peers';
import { describePeerChoice } from './peerWording';
import type { ListedId } from './places';

function readData(file: string) {
  return JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
}

function readFigures(code: string) {
  return readLatestFigures(readData(`indicators/${code}.json`).values);
}

const EN = getMessages('en');
const topology: WorldTopology = readData('world.topo.json');
const countries = topology.objects.countries.geometries.flatMap(({ properties }) =>
  properties && 'iso3' in properties ? [properties] : [],
);
const shipped: PeersByCode = readData('peers.json');

function readShipped(iso3: string): CountryPeers {
  const peers = shipped[iso3];
  if (!peers) throw new Error(`${iso3} has no peers`);
  return peers;
}

function readCodes(iso3: string, id?: PeerListId): string[] {
  return listPeers(readShipped(iso3), id).map((peer) => peer.iso3);
}

const NO_GROUPS: Record<ListedId, readonly string[]> = {
  g7: [],
  g20: [],
  eu: [],
  brics: [],
  greatpowers: [],
  middlepowers: [],
  emergingpowers: [],
};
const FIGURES = new Map([
  ['AAA', 100],
  ['BBB', 200],
  ['CCC', 400],
]);
const SMALL_WORLD: PeerRequest = {
  countries: [
    { iso3: 'AAA', continent: 'Africa' },
    { iso3: 'BBB', continent: 'Africa' },
    { iso3: 'CCC', continent: 'Europe' },
    { iso3: 'DDD', continent: 'Africa' },
  ],
  neighbours: new Map([
    ['AAA', ['CCC', 'DDD', 'BBB']],
    ['DDD', ['AAA', 'BBB']],
  ]),
  groups: NO_GROUPS,
  income: FIGURES,
  population: FIGURES,
  economy: FIGURES,
};

describe('buildPeers', () => {
  it('takes neighbours with a GDP figure on the same continent, and then similar economies', () => {
    expect(buildPeers(SMALL_WORLD).AAA?.peers).toEqual({ neighbour: ['BBB'], similar: ['CCC'] });
  });

  it('gives a country without GDP figures its neighbours alone, the largest economy first', () => {
    expect(buildPeers(SMALL_WORLD).DDD).toEqual({
      peers: { neighbour: ['BBB', 'AAA'], similar: [] },
      lists: {},
    });
  });

  it('counts income twice as much as population', () => {
    const income = new Map([['AAA', 100], ['BBB', 200], ['CCC', 100]]);
    const population = new Map([['AAA', 100], ['BBB', 100], ['CCC', 300]]);
    const { AAA } = buildPeers({ ...SMALL_WORLD, neighbours: new Map(), income, population });
    expect(AAA?.peers.similar).toEqual(['CCC', 'BBB']);
  });

  it('leaves out a country with no peers', () => {
    expect(buildPeers({ ...SMALL_WORLD, neighbours: new Map() })).not.toHaveProperty('DDD');
  });

  it('reads the latest figure of each country', () => {
    expect([...readLatestFigures({ AAA: [1, 2, null], BBB: [null, null, null] })]).toEqual([
      ['AAA', 2],
    ]);
  });
});

describe('the shipped peers', () => {
  it('match the figures and the map the app ships', () => {
    const built = buildPeers({
      countries,
      neighbours: buildNeighbourIndex(topology),
      groups: LISTED_MEMBERS,
      income: readFigures(GDP_PER_CAPITA_SERIES_CODE),
      population: readFigures(POPULATION_SERIES_CODE),
      economy: readFigures(GDP_SERIES_CODE),
    });
    expect(shipped).toEqual(built);
  });

  it('keep Brazil next to its own continent, without French Guiana', () => {
    expect(listPeers(readShipped('BRA')).slice(0, 3)).toEqual([
      { iso3: 'ARG', reason: 'neighbour' },
      { iso3: 'COL', reason: 'neighbour' },
      { iso3: 'MEX', reason: 'similar' },
    ]);
    expect(readCodes('BRA', 'neighbours')).not.toContain('FRA');
  });

  it('fill six places wherever the figures exist', () => {
    const full = Object.keys(shipped).filter((iso3) => readCodes(iso3).length === 6);
    expect(full.length).toBeGreaterThanOrEqual(210);
    expect(shipped).not.toHaveProperty('TWN');
  });

  it('offer no list that is empty or repeats the peers', () => {
    expect(listPlainLists(readShipped('JPN'))).toEqual(['peers', 'continent']);
    expect(listPeerGroups(readShipped('JPN'))).toEqual(['g20', 'g7', 'greatpowers']);
    expect(listPeerGroups(readShipped('URY'))).toEqual([]);
  });
});

describe('pickPeerList', () => {
  it('goes back to the peers when a country does not offer the chosen list', () => {
    expect(pickPeerList(readShipped('BRA'), 'neighbours')).toBe('neighbours');
    expect(pickPeerList(readShipped('JPN'), 'neighbours')).toBe('peers');
  });
});

describe('describePeerChoice', () => {
  const explain = (iso3: string, name: string, id: PeerListId = 'peers') =>
    describePeerChoice(EN, readShipped(iso3), id, name);

  it('says the rule with the number of neighbours of the country', () => {
    expect(explain('BRA', 'Brazil')).toEqual({
      rule: "The app's own choice, since no official list exists: the two largest economies that share a border with Brazil on its continent, then the countries closest to it in income per person and number of people.",
      basis:
        'GDP per capita, GDP and population, latest figures. The choice does not change with the indicator on the map.',
    });
    expect(explain('PRT', 'Portugal').rule).toContain('the largest economy that shares a border');
    expect(explain('JPN', 'Japan').rule).not.toContain('border');
    expect(explain('PRK', 'North Korea').rule).toContain('no GDP figures for North Korea');
  });

  it('says that a list of powers is the app’s own', () => {
    expect(explain('BRA', 'Brazil', 'middlepowers').rule).toContain("The app's own list");
    expect(explain('BRA', 'Brazil', 'g20').rule).not.toContain("The app's own list");
  });
});
