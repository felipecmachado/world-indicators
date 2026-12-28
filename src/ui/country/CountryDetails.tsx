import type { CountriesByCode } from '../../app/atlasData';
import type { SelectedCountry } from '../../app/useAtlas';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describeCountry,
  describeMissing,
  hasStatuses,
  type CountryView,
  type Indicator,
  type IndicatorView,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import { StatusTable } from '../status/StatusTable';
import { CountryChart } from './CountryChart';
import { FactTable } from './FactTable';
import { NeighbourTable } from './NeighbourTable';
import './country.css';

export interface CountryDetailsProps {
  view: IndicatorView;
  selected: SelectedCountry;
  countries: CountriesByCode;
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
  const { view, selected, countries, onOpenCountry, onOpenIndicator } = props;
  const messages = useMessages();
  const { country, view: countryView } = selected;
  const { headline, neighbours, facts } = countryView;
  const { lens, series, span } = view;
  const { indicator } = lens;
  const isStatus = hasStatuses(indicator);

  return (
    <>
      <CountryHeadline
        view={view}
        name={getDisplayName(messages.language, country)}
        country={countryView}
      />
      <CountryChart view={view} selected={selected} />
      {isStatus && neighbours.length > 0 && (
        <StatusTable
          title={`${messages.neighbours}, ${span.to}`}
          indicator={indicator}
          series={series}
          year={span.to}
          codes={[country.iso3, ...neighbours.map(({ iso3 }) => iso3)]}
          selected={country.iso3}
          countries={countries}
          onOpen={onOpenCountry}
        />
      )}
      {!isStatus && headline && (
        <NeighbourTable
          view={view}
          country={countryView}
          headline={headline}
          countries={countries}
          onOpen={onOpenCountry}
        />
      )}
      <FactTable facts={facts} onOpen={onOpenIndicator} />
    </>
  );
}
