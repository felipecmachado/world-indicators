import { useId } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { PeersPage } from '../../app/peersPage';
import type { SelectedCountry } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  capitalize,
  describeCountry,
  describeMissing,
  describePeerPlace,
  describePlaceSpan,
  hasChange,
  hasLevelMap,
  hasStatuses,
  isPlaceId,
  isSparse,
  listPlacesOf,
  readMembers,
  WORLD_PLACE,
  type IndicatorView,
  type PeerListId,
  type PlaceId,
} from '../../indicators';
import { CountryPicker } from '../compare/CountryPicker';
import { CountryChart } from '../country/CountryChart';
import '../country/country.css';
import { buildGroupRow, buildMemberRows } from '../place/placeRows';
import { PlaceTable } from '../place/PlaceTable';
import '../place/place.css';
import type { OpenSquare } from '../report/VerdictSquares';
import { PeersPart } from './PeersPart';
import { RankStrip } from './RankStrip';

export interface CountrySummaryProps {
  view: IndicatorView;
  selected: SelectedCountry;
  peersPage: PeersPage | null;
  countries: CountriesByCode;
  places: PlacesState;
  onChoosePeerList: (list: PeerListId) => void;
  onAddPeer: (country: Country) => void;
  onRemovePeer: (country: Country) => void;
  onSeePeersOverTime: () => void;
  onOpen: OpenSquare;
  onOpenPlace: (place: PlaceId) => void;
}

const NO_LINES: readonly ComparedCountry[] = [];

interface CountryPlacesProps {
  view: IndicatorView;
  country: Country;
  countries: CountriesByCode;
  places: PlacesState;
  onOpen: OpenSquare;
  onOpenPlace: (place: PlaceId) => void;
}

function CountryPlaces(props: CountryPlacesProps) {
  const { view, country, countries, places, onOpen, onOpenPlace } = props;
  const messages = useMessages();
  const { lens, span } = view;
  const { indicator, windowYears } = lens;
  const { iso3 } = country;
  const world = places.getShownReport(WORLD_PLACE);
  const ids = places.reports ? listPlacesOf(places.reports.places, iso3) : [];
  const placeIds: readonly PlaceId[] = [...ids, WORLD_PLACE];
  const groups = placeIds.flatMap((id) => places.getShownReport(id) ?? []);
  const own = buildMemberRows(messages, readMembers(view, [iso3]), countries);
  const period = isSparse(indicator) ? null : span.to;
  return (
    <PlaceTable
      title={messages.bar.itsPlaces(getDisplayName(messages.language, country))}
      nameLabel={messages.report.place}
      rows={[...own, ...groups.map((report) => buildGroupRow(messages, report))]}
      openingSort={null}
      period={period}
      basePeriod={isSparse(indicator) ? null : span.from}
      figureLabel={period ?? messages.places.latest}
      changeLabel={world ? capitalize(describePlaceSpan(messages, world)) : messages.change}
      hasFigure={hasLevelMap(indicator)}
      hasChange={windowYears !== null && hasChange(indicator)}
      onOpen={(id) => (isPlaceId(id) ? onOpenPlace(id) : onOpen(id, false))}
    />
  );
}

export function CountrySummary(props: CountrySummaryProps) {
  const { view, selected, peersPage, countries, places } = props;
  const { onChoosePeerList, onAddPeer, onRemovePeer, onSeePeersOverTime } = props;
  const { onOpen, onOpenPlace } = props;
  const messages = useMessages();
  const peersId = useId();
  const { country, view: countryView, peers, arePeersPending } = selected;
  const { iso3 } = country;
  const { indicator, windowYears } = view.lens;
  const nameCountry = (code: string) => {
    const match = countries.get(code);
    return match ? getDisplayName(messages.language, match) : code;
  };
  const name = nameCountry(iso3);
  const peerPlace =
    peersPage &&
    describePeerPlace(messages, {
      view,
      iso3,
      peers: peersPage.peers.map((peer) => peer.iso3),
      nameCountry,
    });
  const sentence = (
    <p className="country-summary-sentence">
      {describeCountry(messages, view, countryView, name) ?? describeMissing(messages, view)}
      {peerPlace && <span> {peerPlace}</span>}
    </p>
  );
  if (arePeersPending) return sentence;
  return (
    <div className="country-summary">
      {sentence}
      <RankStrip
        view={view}
        iso3={iso3}
        name={name}
        lines={peersPage?.lines ?? NO_LINES}
        countries={countries}
      />
      {peersPage ? (
        <PeersPart
          view={view}
          selected={selected}
          peers={peers}
          page={peersPage}
          countries={countries}
          onChooseList={onChoosePeerList}
          onAdd={onAddPeer}
          onRemove={onRemovePeer}
          onSeeOverTime={onSeePeersOverTime}
          onOpen={onOpen}
          onOpenPlace={onOpenPlace}
        />
      ) : (
        <>
          <section className="country-peers" aria-labelledby={peersId}>
            <h3 className="small-caps" id={peersId}>
              {messages.peers.itsPeers}
            </h3>
            <CountryPicker countries={countries} compared={[country]} onPick={onAddPeer} />
          </section>
          <div className="country-summary-chart">
            <CountryChart view={view} selected={selected} />
          </div>
        </>
      )}
      {!hasStatuses(indicator) && (
        <div className="country-summary-tables">
          <CountryPlaces
            key={`${indicator.id} ${windowYears}`}
            view={view}
            country={country}
            countries={countries}
            places={places}
            onOpen={onOpen}
            onOpenPlace={onOpenPlace}
          />
        </div>
      )}
    </div>
  );
}
