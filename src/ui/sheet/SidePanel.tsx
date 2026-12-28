import { useState } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { SelectedCountry } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  getPlaceName,
  isQuarterly,
  isRegionId,
  PEERS_LIST,
  WORLD_PLACE,
  type Indicator,
  type IndicatorView,
  type PeerListId,
  type PlaceId,
} from '../../indicators';
import { CountryDetails } from '../country/CountryDetails';
import { CompareIcon, ExpandIcon } from '../icons';
import { PlaceDetails } from '../place/PlaceDetails';
import { SheetFrame } from './SheetFrame';
import type { SheetResize } from './useSheetWidth';

export interface SidePanelProps {
  view: IndicatorView | null;
  selected: SelectedCountry | null;
  indicator: Indicator;
  places: PlacesState;
  countries: CountriesByCode;
  hasOrigin: boolean;
  resize: SheetResize;
  onOpenCountry: (country: Country, isAdding: boolean) => void;
  onOpenPlace: (place: PlaceId) => void;
  onOpenIndicator: (indicator: Indicator) => void;
  onOpenLedger: () => void;
  onOpenSummary: (country: Country, peerList: PeerListId) => void;
  onCompare: (country: Country) => void;
  onCopyLink: (() => void) | null;
  onRetry: () => void;
  onClose: () => void;
}

export function SidePanel(props: SidePanelProps) {
  const { view, selected, indicator, places, countries, hasOrigin, resize } = props;
  const { onOpenCountry, onOpenPlace, onOpenIndicator, onOpenLedger } = props;
  const { onOpenSummary, onCompare, onCopyLink, onRetry, onClose } = props;
  const messages = useMessages();
  const [peerList, setPeerList] = useState<PeerListId>(PEERS_LIST);
  const { place, memberCount } = places;
  const placeName = getPlaceName(messages, place);

  if (view && selected) {
    const { country } = selected;
    const name = getDisplayName(messages.language, country);
    return (
      <SheetFrame
        contentId={`${country.iso3} ${indicator.id}`}
        name={name}
        caption={messages.continents[country.continent]}
        origin={hasOrigin ? { name: placeName, onBack: () => onOpenPlace(place) } : null}
        action={
          <>
            <button
              type="button"
              className="sheet-action"
              aria-label={messages.openSummary(name)}
              title={messages.bar.views.summary}
              onClick={() => onOpenSummary(country, peerList)}
            >
              <ExpandIcon />
            </button>
            <button
              type="button"
              className="sheet-action"
              aria-label={messages.compareCountry(name)}
              title={messages.compare}
              onClick={() => onCompare(country)}
            >
              <CompareIcon />
            </button>
          </>
        }
        resize={resize}
        onCopyLink={onCopyLink}
        onClose={onClose}
      >
        <CountryDetails
          view={view}
          selected={selected}
          countries={countries}
          peerList={peerList}
          onChoosePeerList={setPeerList}
          onOpenCountry={onOpenCountry}
          onOpenIndicator={onOpenIndicator}
        />
      </SheetFrame>
    );
  }

  const describeSize =
    place === WORLD_PLACE || isRegionId(place)
      ? messages.places.countTerritories
      : messages.places.groupOf;
  return (
    <SheetFrame
      contentId={place}
      name={placeName}
      caption={memberCount === null ? messages.loading : describeSize(memberCount)}
      origin={null}
      resize={resize}
      onCopyLink={onCopyLink}
      onClose={onClose}
    >
      <PlaceDetails
        places={places}
        countries={countries}
        isQuarterlyShown={isQuarterly(indicator)}
        onOpenCountry={(country) => onOpenCountry(country, false)}
        onChoose={onOpenPlace}
        onOpenLedger={onOpenLedger}
        onRetry={onRetry}
      />
    </SheetFrame>
  );
}
