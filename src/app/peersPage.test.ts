import { describe, expect, it } from 'vitest';
import type { Country } from '../data/types';
import type { CountryPeers } from '../indicators';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import { readPeersScope } from './peersPage';

const COUNTRIES: CountriesByCode = new Map(
  ['BRA', 'ARG', 'MEX'].map((iso3) => [iso3, { iso3 } as Country]),
);
const PEERS: CountryPeers = {
  peers: { neighbour: ['ARG'], similar: ['XXX', 'MEX'] },
  lists: { similar: ['MEX'] },
};

function read(peers: CountryPeers | null, chosen: 'peers' | 'similar' | 'g20') {
  return readPeersScope({ country: COUNTRIES.get('BRA')!, peers }, chosen, COUNTRIES);
}

describe('readPeersScope', () => {
  it('gives the country the first colour and each peer on the map the next one', () => {
    const scope = read(PEERS, 'peers');
    expect(scope?.lines.map(({ iso3, color }) => [iso3, color])).toEqual([
      ['BRA', COMPARED_COLORS[0]],
      ['ARG', COMPARED_COLORS[1]],
      ['MEX', COMPARED_COLORS[2]],
    ]);
    expect(scope?.peers.map(({ iso3 }) => iso3)).toEqual(['ARG', 'MEX']);
  });

  it('follows the chosen list, or the peers when the country does not have it', () => {
    expect(read(PEERS, 'similar')?.lines.map(({ iso3 }) => iso3)).toEqual(['BRA', 'MEX']);
    expect(read(PEERS, 'g20')?.list).toBe('peers');
  });

  it('has nothing for a country without peers', () => {
    expect(read(null, 'peers')).toBeNull();
  });
});
