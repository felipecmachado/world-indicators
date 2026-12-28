import { describe, expect, it } from 'vitest';
import type { Country } from '../data/types';
import type { CountryPeers, PeerListId } from '../indicators';
import { COMPARED_COLORS } from '../theme/comparedColors';
import type { CountriesByCode } from './atlasData';
import type { PageList } from './pageList';
import { readPeersScope } from './peersPage';

const COUNTRIES: CountriesByCode = new Map(
  ['BRA', 'ARG', 'MEX', 'CHL'].map((iso3) => [iso3, { iso3 } as Country]),
);
const PEERS: CountryPeers = {
  peers: { neighbour: ['ARG'], similar: ['XXX', 'MEX'] },
  lists: { similar: ['MEX'] },
};

function read(
  peers: CountryPeers | null,
  list: PeerListId,
  edited: PageList['edited'] = null,
  iso3 = 'BRA',
) {
  const country = COUNTRIES.get('BRA')!;
  return readPeersScope({ country, peers }, { iso3, list, edited }, COUNTRIES);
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
    expect(read(PEERS, 'g20')?.pageList.list).toBe('peers');
  });

  it('gives an added country the slot of the one taken out, and says who added it', () => {
    const scope = read(PEERS, 'peers', ['BRA', 'CHL', 'MEX']);
    expect(scope?.lines.map(({ iso3, color }) => [iso3, color])).toEqual([
      ['BRA', COMPARED_COLORS[0]],
      ['CHL', COMPARED_COLORS[1]],
      ['MEX', COMPARED_COLORS[2]],
    ]);
    expect(scope?.peers).toEqual([
      { iso3: 'CHL', reason: 'added' },
      { iso3: 'MEX', reason: 'similar' },
    ]);
  });

  it('compares the edited list with the list it comes from', () => {
    expect(read(PEERS, 'similar', ['BRA', 'MEX', 'ARG'])?.peers).toEqual([
      { iso3: 'MEX', reason: null },
      { iso3: 'ARG', reason: 'added' },
    ]);
  });

  it('drops the codes that are not a country from an edited list', () => {
    const scope = read(PEERS, 'peers', ['BRA', 'XXX', 'ARG']);
    expect(scope?.pageList.edited).toEqual(['BRA', null, 'ARG']);
    expect(scope?.lines.map(({ iso3 }) => iso3)).toEqual(['BRA', 'ARG']);
  });

  it('ignores the list of another country', () => {
    expect(read(PEERS, 'similar', ['ARG', 'CHL'], 'ARG')?.pageList).toEqual({
      iso3: 'BRA',
      list: 'peers',
      edited: null,
    });
  });

  it('has nothing for a country without peers, until one is added', () => {
    expect(read(null, 'peers')).toBeNull();
    expect(read(null, 'peers', ['BRA', 'CHL'])?.peers).toEqual([{ iso3: 'CHL', reason: 'added' }]);
  });

  it('keeps a list that was emptied', () => {
    expect(read(PEERS, 'peers', ['BRA', null, null])?.lines).toHaveLength(1);
  });
});
