import type { CountriesByCode } from '../../app/atlasData';
import type { SelectedCountry } from '../../app/useAtlas';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describeCountry,
  describeMissing,
  type CountryView,
  type Indicator,
  type IndicatorView,
  type PeerListId,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import { CountryChart } from './CountryChart';
import { FactTable } from './FactTable';
import { PeerSection } from './PeerSection';
import './country.css';

export interface CountryDetailsProps {
  view: IndicatorView;
  selected: SelectedCountry;
  countries: CountriesByCode;
  peerList: PeerListId;
  onChoosePeerList: (id: PeerListId) => void;
  onOpenCountry: (country: Country, isAdding: boolean) => void;
  onOpenIndicator: (indicator: Indicator) => void;
}

interface CountryHeadlineProps {
  view: IndicatorView;
  name: string;
  country: CountryView;
}

function CountryHeadline({ view, name, country }: CountryHeadlineProps) {
  const messages = useMessages();
  const { headline, iso3 } = country;
  if (!headline) return <p className="sheet-no-data">{describeMissing(messages, view)}</p>;
  return (
    <div>
      <p className="sheet-headline">
        <span className="sheet-swatch" style={{ background: toCssBackground(view.getFill(iso3)) }} />
        <span className="sheet-value">{headline.text}</span>
        <span className="sheet-caption">{headline.caption}</span>
      </p>
      <p className="sheet-sentence">{describeCountry(messages, view, country, name)}</p>
    </div>
  );
}

export function CountryDetails(props: CountryDetailsProps) {
  const { view, selected, countries, peerList } = props;
  const { onChoosePeerList, onOpenCountry, onOpenIndicator } = props;
  const messages = useMessages();
  const { country, view: countryView, peers } = selected;

  return (
    <>
      <CountryHeadline
        view={view}
        name={getDisplayName(messages.language, country)}
        country={countryView}
      />
      <CountryChart view={view} selected={selected} />
      {peers && (
        <PeerSection
          view={view}
          country={country}
          peers={peers}
          chosenList={peerList}
          countries={countries}
          onChooseList={onChoosePeerList}
          onOpen={onOpenCountry}
        />
      )}
      <FactTable facts={countryView.facts} onOpen={onOpenIndicator} />
    </>
  );
}
