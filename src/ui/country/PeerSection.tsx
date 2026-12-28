import { useId } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  getComparisonPeriod,
  hasStatuses,
  listPeerNotes,
  listPeers,
  pickPeerList,
  type CountryPeers,
  type IndicatorView,
  type PeerListId,
} from '../../indicators';
import { StatusRows } from '../status/StatusRows';
import { PeerLists } from './PeerLists';
import { PeerRule } from './PeerRule';
import { PeerTable } from './PeerTable';
import './peers.css';

export interface PeerSectionProps {
  view: IndicatorView;
  country: Country;
  peers: CountryPeers;
  chosenList: PeerListId;
  countries: CountriesByCode;
  onChooseList: (id: PeerListId) => void;
  onOpen: (country: Country, isAdding: boolean) => void;
}

export function PeerSection(props: PeerSectionProps) {
  const { view, country, peers, chosenList, countries, onChooseList, onOpen } = props;
  const messages = useMessages();
  const titleId = useId();
  const { iso3 } = country;
  const { lens, series, span } = view;
  const { indicator } = lens;
  const isStatus = hasStatuses(indicator);
  const list = pickPeerList(peers, chosenList);
  const shown = listPeers(peers, list);
  const codes = shown.map((peer) => peer.iso3);
  const notes = listPeerNotes(messages, shown);
  const period = isStatus ? span.to : getComparisonPeriod(messages, view);
  const title = `${messages.peers.title}, ${period}`;

  return (
    <section className="sheet-section peer-section" aria-labelledby={titleId}>
      <h3 className="small-caps" id={titleId}>
        {title}
      </h3>
      <PeerLists
        peers={peers}
        continent={country.continent}
        chosen={list}
        onChoose={onChooseList}
      />
      {isStatus ? (
        <StatusRows
          title={title}
          indicator={indicator}
          series={series}
          year={span.to}
          codes={[iso3, ...codes]}
          selected={iso3}
          countries={countries}
          notes={notes}
          onOpen={onOpen}
        />
      ) : (
        <PeerTable
          title={title}
          view={view}
          iso3={iso3}
          codes={codes}
          notes={notes}
          countries={countries}
          onOpen={onOpen}
        />
      )}
      <PeerRule country={country} peers={peers} list={list} />
    </section>
  );
}
