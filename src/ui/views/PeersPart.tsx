import { useId, useState, type MouseEvent } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import { isFull } from '../../app/comparison';
import type { PeersPage } from '../../app/peersPage';
import type { SelectedCountry } from '../../app/useAtlas';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  getComparisonPeriod,
  hasStatuses,
  listPeerNotes,
  PEERS_LIST,
  WORLD_CODE,
  WORLD_PLACE,
  type CountryPeers,
  type IndicatorView,
  type PeerListId,
  type PlaceId,
  type Series,
} from '../../indicators';
import { FrequencySwitch, type ChartFrequency } from '../chart/HistoryChart';
import { ComparedChips } from '../compare/ComparedChips';
import { CompareHistory } from '../compare/CompareHistory';
import { CompareTable } from '../compare/CompareTable';
import { CountryPicker } from '../compare/CountryPicker';
import { CountryRows } from '../compare/CountryRows';
import type { Emphasise, OpenLine } from '../compare/emphasis';
import '../compare/compare-page.css';
import { PeerLists } from '../country/PeerLists';
import { PeerRule } from '../country/PeerRule';
import { PeerTable } from '../country/PeerTable';
import '../country/peers.css';
import { ArrowIcon } from '../icons';
import type { OpenSquare } from '../report/VerdictSquares';
import { StatusRows } from '../status/StatusRows';

export interface PeersPartProps {
  view: IndicatorView;
  selected: SelectedCountry;
  peers: CountryPeers | null;
  page: PeersPage;
  countries: CountriesByCode;
  onChooseList: (list: PeerListId) => void;
  onAdd: (country: Country) => void;
  onRemove: (country: Country) => void;
  onSeeOverTime: () => void;
  onOpen: OpenSquare;
  onOpenPlace: (place: PlaceId) => void;
}

interface PeersHistoryProps {
  view: IndicatorView;
  selected: SelectedCountry;
  lines: readonly ComparedCountry[];
  quarterlySeries: Series | null;
  emphasised: string | null;
  onEmphasise: Emphasise;
  onOpen: OpenLine;
}

const MIN_NAMED_WIDTH = 480;

function PeersHistory(props: PeersHistoryProps) {
  const { view, selected, lines, quarterlySeries, emphasised, onEmphasise, onOpen } = props;
  const [frequency, setFrequency] = useState<ChartFrequency>('annual');
  const { country, isHistoryPending } = selected;
  const { annual, quarterly } = selected.view.histories;
  const quarters = frequency === 'quarterly' && quarterly !== null ? quarterlySeries : null;
  const world = annual?.world ?? [];
  return (
    <div className="country-peer-history">
      <CompareHistory
        view={view}
        series={quarters ?? view.series}
        world={quarters !== null || world.length === 0 ? null : world}
        compared={lines}
        emphasised={emphasised}
        mainId={country.iso3}
        minNamedWidth={MIN_NAMED_WIDTH}
        action={
          quarterly === null ? (
            isHistoryPending && <div className="chart-switch-space" />
          ) : (
            <FrequencySwitch frequency={frequency} onChange={setFrequency} />
          )
        }
        onEmphasise={onEmphasise}
        onOpen={onOpen}
      />
    </div>
  );
}

export function PeersPart(props: PeersPartProps) {
  const { view, selected, peers, page, countries } = props;
  const { onChooseList, onAdd, onRemove, onSeeOverTime, onOpen, onOpenPlace } = props;
  const messages = useMessages();
  const titleId = useId();
  const [emphasised, setEmphasised] = useState<string | null>(null);
  const { country } = selected;
  const { iso3 } = country;
  const { pageList, slots, lines, rows } = page;
  const { list, edited } = pageList;
  const { lens, series, span } = view;
  const { indicator } = lens;
  const isStatus = hasStatuses(indicator);
  const peerLines = lines.filter((line) => line.iso3 !== iso3);
  const name = getDisplayName(messages.language, country);
  const period = isStatus ? span.to : getComparisonPeriod(messages, view);
  const shared = {
    title: `${messages.peers.title}, ${period}`,
    countries,
    notes: listPeerNotes(messages, page.peers),
    onOpen: (opened: Country, isAdding: boolean) => onOpen(opened.iso3, isAdding),
  };
  const openLine: OpenLine = (code, isAdding) =>
    code === WORLD_CODE ? onOpenPlace(WORLD_PLACE) : onOpen(code, isAdding);

  const goBackToChoice = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    currentTarget.closest<HTMLElement>('.full-page')?.focus({ preventScroll: true });
    onChooseList(PEERS_LIST);
  };

  return (
    <>
      <section className="country-peers" aria-labelledby={titleId}>
        <h3 className="small-caps" id={titleId}>
          {messages.peers.itsPeers}
        </h3>
        {edited !== null && <span className="peers-own">{messages.peers.yourList}</span>}
        {edited !== null && peers && (
          <button type="button" className="peer-rule-button" onClick={goBackToChoice}>
            {messages.peers.backToChoice}
          </button>
        )}
        {edited === null && peers && (
          <>
            <PeerLists
              peers={peers}
              continent={country.continent}
              chosen={list}
              onChoose={onChooseList}
            />
            <PeerRule country={country} peers={peers} list={list} />
          </>
        )}
        <div className="country-peer-picks">
          {peerLines.length > 0 && (
            <ComparedChips
              compared={peerLines}
              onRemove={onRemove}
              onEmphasise={setEmphasised}
            />
          )}
          {isFull(slots) ? (
            <span className="peers-limit">{messages.countryLimit}</span>
          ) : (
            <CountryPicker countries={countries} compared={lines} onPick={onAdd} />
          )}
          {peerLines.length > 0 && (
            <button type="button" className="peers-over-time" onClick={onSeeOverTime}>
              <ArrowIcon />
              {messages.peers.seeOverTime}
            </button>
          )}
        </div>
      </section>
      <div className="country-peer-lines">
        <PeersHistory
          key={indicator.id}
          view={view}
          selected={selected}
          lines={lines}
          quarterlySeries={page.quarterlySeries}
          emphasised={emphasised}
          onEmphasise={setEmphasised}
          onOpen={openLine}
        />
        <section className="country-peer-bars">
          <h3 className="small-caps">{period}</h3>
          {isStatus ? (
            <StatusRows
              {...shared}
              indicator={indicator}
              series={series}
              year={span.to}
              codes={lines.map((line) => line.iso3)}
              selected={iso3}
            />
          ) : (
            <PeerTable
              {...shared}
              view={view}
              iso3={iso3}
              codes={peerLines.map((line) => line.iso3)}
              colors={new Map(lines.map((line) => [line.iso3, line.color]))}
            />
          )}
        </section>
      </div>
      <section className="country-summary-figures">
        <h3 className="small-caps">{messages.peers.mainFigures(name)}</h3>
        <CountryRows rows={rows} compared={lines} onEmphasise={setEmphasised} onOpen={openLine} />
        <CompareTable rows={rows} compared={lines} />
      </section>
    </>
  );
}
