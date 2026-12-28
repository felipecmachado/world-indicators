import type { PeerPicks } from '../../app/peerPicks';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import type { Messages } from '../../i18n';
import type { CountriesLabel } from '../../i18n/phrases';

export function nameCountries(
  { bar, language }: Messages,
  compared: readonly ComparedCountry[],
  peerPicks: PeerPicks | null,
): CountriesLabel {
  if (peerPicks?.isExact) {
    return bar.inPeers(getDisplayName(language, peerPicks.country), peerPicks.peers.length);
  }
  return bar.inCountries(compared.map(({ country }) => getDisplayName(language, country)));
}
