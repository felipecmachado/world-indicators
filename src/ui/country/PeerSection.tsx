import { useId, useState } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describePeerChoice,
  getComparisonPeriod,
  hasStatuses,
  listPeers,
  pickPeerList,
  type CountryPeers,
  type IndicatorView,
  type PeerListId,
} from '../../indicators';
import { StatusRows } from '../status/StatusRows';
import { PeerLists } from './PeerLists';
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
  const [isRuleOpen, setIsRuleOpen] = useState(false);
  const titleId = useId();
  const ruleId = useId();
  const { iso3 } = country;
  const { lens, series, span } = view;
  const { indicator } = lens;
  const isStatus = hasStatuses(indicator);
  const list = pickPeerList(peers, chosenList);
  const shown = listPeers(peers, list);
  const codes = shown.map((peer) => peer.iso3);
  const notes = new Map(
    shown.flatMap(({ iso3: code, reason }): [string, string][] =>
      reason ? [[code, messages.peers.reasons[reason]]] : [],
    ),
  );
  const period = isStatus ? span.to : getComparisonPeriod(messages, view);
  const title = `${messages.peers.title}, ${period}`;
  const name = getDisplayName(messages.language, country);
  const { rule, basis } = describePeerChoice(messages, peers, list, name);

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
      <button
        type="button"
        className="peer-rule-button"
        aria-expanded={isRuleOpen}
        aria-controls={isRuleOpen ? ruleId : undefined}
        onClick={() => setIsRuleOpen(!isRuleOpen)}
      >
        {messages.peers.howChosen}
      </button>
      {isRuleOpen && (
        <div id={ruleId} className="peer-rule">
          <p>{rule}</p>
          <p>{basis}</p>
        </div>
      )}
    </section>
  );
}
