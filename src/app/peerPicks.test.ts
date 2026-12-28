import { describe, expect, it } from 'vitest';
import type { Country } from '../data/types';
import type { PeersByCode } from '../indicators';
import type { CountriesByCode } from './atlasData';
import { readPeerPicks } from './peerPicks';
import type { ComparedCountry } from './useScope';

const CODES = ['BRA', 'ARG', 'MEX', 'TWN', 'CHL', 'PER', 'BOL', 'URY', 'PRY', 'ECU', 'VEN'];
const COUNTRIES: CountriesByCode = new Map(CODES.map((iso3) => [iso3, { iso3 } as Country]));
const PEERS: PeersByCode = {
  BRA: { peers: { neighbour: ['ARG'], similar: ['XXX', 'MEX'] }, lists: {} },
};

function read(...codes: readonly string[]) {
  const compared = codes.map((iso3, slot): ComparedCountry => {
    return { iso3, slot, color: '', country: COUNTRIES.get(iso3)! };
  });
  return readPeerPicks(compared, PEERS, COUNTRIES);
}

describe('readPeerPicks', () => {
  it('tells a country with exactly its peers, in any order', () => {
    expect(read('BRA', 'ARG', 'MEX')).toMatchObject({ peers: ['ARG', 'MEX'], isExact: true });
    expect(read('BRA', 'MEX', 'ARG')?.isExact).toBe(true);
    expect(read('BRA', 'ARG')?.isExact).toBe(false);
    expect(read('BRA', 'ARG', 'CHL')?.isExact).toBe(false);
    expect(read('BRA', 'ARG', 'MEX', 'CHL')?.isExact).toBe(false);
  });

  it('offers the peers that are missing, while they fit', () => {
    expect(read('BRA')?.isOffered).toBe(true);
    expect(read('BRA', 'CHL', 'ARG')?.isOffered).toBe(true);
    expect(read('BRA', 'MEX', 'CHL', 'ARG')?.isOffered).toBe(false);
    const others = ['CHL', 'PER', 'BOL', 'URY', 'PRY', 'ECU', 'VEN'];
    expect(read('BRA', ...others)?.isOffered).toBe(true);
    expect(read('BRA', 'TWN', ...others)?.isOffered).toBe(false);
  });

  it('follows the first country alone', () => {
    expect(read('ARG', 'BRA', 'MEX')).toBeNull();
    expect(read('TWN')).toBeNull();
    expect(read()).toBeNull();
  });
});
