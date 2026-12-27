import type { CountriesByCode } from '../../app/atlasData';
import type { SelectedCountry } from '../../app/useAtlas';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  describeCountry,
  describeMissing,
  getSeriesTitle,
  isQuarterly,
  type CountryView,
  type IndicatorView,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import { HistoryChart } from '../chart/HistoryChart';
import { BackIcon, CloseIcon, CompareIcon, LinkIcon } from '../icons';
import { FactTable } from './FactTable';
import { NeighbourTable } from './NeighbourTable';
import './country.css';

export interface SheetOrigin {
  name: string;
  onBack: () => void;
}

export interface CountrySheetProps {
  view: IndicatorView;
  selected: SelectedCountry;
  countries: CountriesByCode;
  origin: SheetOrigin | null;
  onCompare: () => void;
  onCopyLink: (() => void) | null;
  onClose: () => void;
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

export function CountrySheet(props: CountrySheetProps) {
  const { view, selected, countries, origin, onCompare, onCopyLink, onClose } = props;
  const messages = useMessages();
  const { country, view: countryView, isHistoryPending } = selected;
  const { indicator } = view.lens;
  const name = getDisplayName(messages.language, country);

  return (
    <aside className="sheet" aria-label={name}>
      <div key={country.iso3} className="sheet-scroll">
        {origin && (
          <button
            type="button"
            className="sheet-back"
            aria-label={messages.places.backTo(origin.name)}
            onClick={origin.onBack}
          >
            <BackIcon />
            {origin.name}
          </button>
        )}
        <header className="sheet-header">
          <div className="sheet-heading">
            <p className="small-caps">{messages.continents[country.continent]}</p>
            <h2>{name}</h2>
          </div>
          <button
            type="button"
            className="sheet-action"
            aria-label={messages.compareCountry(name)}
            title={messages.compare}
            onClick={onCompare}
          >
            <CompareIcon />
          </button>
          {onCopyLink && (
            <button
              type="button"
              className="sheet-action"
              aria-label={messages.copyLinkTo(name)}
              onClick={onCopyLink}
            >
              <LinkIcon />
            </button>
          )}
          <button
            type="button"
            className="sheet-action"
            aria-label={messages.closeSheet(name)}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </header>
        <CountryHeadline view={view} name={name} country={countryView} />
        <HistoryChart
          key={indicator.id}
          title={getSeriesTitle(messages, indicator)}
          countryName={name}
          indicator={indicator}
          histories={countryView.histories}
          isPending={isHistoryPending}
          chosenYear={view.isLatest ? null : view.span.to}
          judged={countryView.judged}
          defaultFrequency={isQuarterly(indicator) ? 'quarterly' : 'annual'}
        />
        {countryView.headline && (
          <NeighbourTable
            view={view}
            country={countryView}
            headline={countryView.headline}
            countries={countries}
          />
        )}
        <FactTable facts={countryView.facts} />
      </div>
    </aside>
  );
}
