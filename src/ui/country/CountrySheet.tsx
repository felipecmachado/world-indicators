import type { CountriesByCode, SelectedCountry } from '../../app/useAtlas';
import { getContinentName, getDisplayName } from '../../data/displayName';
import {
  describeCountry,
  getSeriesTitle,
  isQuarterly,
  type CountryView,
  type IndicatorView,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import { HistoryChart } from '../chart/HistoryChart';
import { CloseIcon } from '../icons';
import { FactTable } from './FactTable';
import { NeighbourTable } from './NeighbourTable';
import './country.css';

export interface CountrySheetProps {
  view: IndicatorView;
  selected: SelectedCountry;
  countries: CountriesByCode;
  onClose: () => void;
}

interface CountryHeadlineProps {
  view: IndicatorView;
  country: CountryView;
}

function CountryHeadline({ view, country }: CountryHeadlineProps) {
  const { headline, iso3 } = country;
  if (!headline) return <p className="sheet-no-data">No data for this indicator</p>;
  return (
    <div>
      <p className="sheet-headline">
        <span className="sheet-swatch" style={{ background: toCssBackground(view.getFill(iso3)) }} />
        <span className="sheet-value">{headline.text}</span>
        <span className="sheet-caption">{headline.caption}</span>
      </p>
      <p className="sheet-sentence">{describeCountry(view, country)}</p>
    </div>
  );
}

export function CountrySheet({ view, selected, countries, onClose }: CountrySheetProps) {
  const { country, view: countryView } = selected;
  const name = getDisplayName(country);

  return (
    <aside className="sheet" aria-label={name}>
      <div key={country.iso3} className="sheet-scroll">
        <header className="sheet-header">
          <div className="sheet-heading">
            <p className="small-caps">{getContinentName(country)}</p>
            <h2>{name}</h2>
          </div>
          <button
            type="button"
            className="sheet-close"
            aria-label={`Close the ${name} sheet`}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </header>
        <CountryHeadline view={view} country={countryView} />
        <HistoryChart
          key={view.indicator.id}
          title={getSeriesTitle(view.indicator)}
          countryName={name}
          indicator={view.indicator}
          histories={countryView.histories}
          defaultFrequency={isQuarterly(view.indicator.measure) ? 'quarterly' : 'annual'}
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
