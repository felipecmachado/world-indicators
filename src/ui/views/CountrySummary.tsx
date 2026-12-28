import type { CountriesByCode } from '../../app/atlasData';
import type { SelectedCountry } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  capitalize,
  describeCountry,
  describeMissing,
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
  type PlaceId,
} from '../../indicators';
import { CountryChart } from '../country/CountryChart';
import '../country/country.css';
import { buildGroupRow, buildMemberRows } from '../place/placeRows';
import { PlaceTable } from '../place/PlaceTable';
import '../place/place.css';
import type { OpenSquare } from '../report/VerdictSquares';
import { StatusTable } from '../status/StatusTable';
import { RankStrip } from './RankStrip';

export interface CountrySummaryProps {
  view: IndicatorView;
  selected: SelectedCountry;
  countries: CountriesByCode;
  places: PlacesState;
  onOpen: OpenSquare;
  onOpenPlace: (place: PlaceId) => void;
}

interface CountryTablesProps extends Omit<CountrySummaryProps, 'selected'> {
  country: Country;
  neighbours: readonly string[];
}

function CountryTables(props: CountryTablesProps) {
  const { view, country, neighbours, countries, places, onOpen, onOpenPlace } = props;
  const messages = useMessages();
  const { lens, series, span } = view;
  const { indicator, windowYears } = lens;
  const { iso3 } = country;
  if (hasStatuses(indicator)) {
    return (
      <StatusTable
        title={`${messages.neighbours}, ${span.to}`}
        indicator={indicator}
        series={series}
        year={span.to}
        codes={[iso3, ...neighbours]}
        selected={iso3}
        countries={countries}
        onOpen={(opened) => onOpen(opened.iso3, false)}
      />
    );
  }
  const world = places.getShownReport(WORLD_PLACE);
  const ids = places.reports ? listPlacesOf(places.reports.places, iso3) : [];
  const placeIds: readonly PlaceId[] = [...ids, WORLD_PLACE];
  const groups = placeIds.flatMap((id) => places.getShownReport(id) ?? []);
  const readRows = (codes: readonly string[]) =>
    buildMemberRows(messages, readMembers(view, codes), countries);
  const near = readRows(neighbours).filter(({ figure, change }) => figure ?? change);
  const period = isSparse(indicator) ? null : span.to;
  const shared = {
    openingSort: null,
    period,
    basePeriod: isSparse(indicator) ? null : span.from,
    figureLabel: period ?? messages.places.latest,
    changeLabel: world ? capitalize(describePlaceSpan(messages, world)) : messages.change,
    hasFigure: hasLevelMap(indicator),
    hasChange: windowYears !== null && hasChange(indicator),
  };
  return (
    <>
      <PlaceTable
        title={messages.bar.itsPlaces(getDisplayName(messages.language, country))}
        nameLabel={messages.report.place}
        rows={[...readRows([iso3]), ...groups.map((report) => buildGroupRow(messages, report))]}
        onOpen={(id) => (isPlaceId(id) ? onOpenPlace(id) : onOpen(id, false))}
        {...shared}
      />
      {near.length > 0 && (
        <PlaceTable
          title={messages.neighbours}
          nameLabel={messages.country}
          rows={near}
          onOpen={(id) => onOpen(id, false)}
          {...shared}
        />
      )}
    </>
  );
}

export function CountrySummary(props: CountrySummaryProps) {
  const { view, selected, countries, places, onOpen, onOpenPlace } = props;
  const messages = useMessages();
  const { country, view: countryView } = selected;
  const name = getDisplayName(messages.language, country);
  return (
    <div className="country-summary">
      <p className="country-summary-sentence">
        {describeCountry(messages, view, countryView, name) ?? describeMissing(messages, view)}
      </p>
      <RankStrip view={view} iso3={country.iso3} name={name} countries={countries} />
      <div className="country-summary-chart">
        <CountryChart view={view} selected={selected} />
      </div>
      <div className="country-summary-tables">
        <CountryTables
          key={`${view.lens.indicator.id} ${view.lens.windowYears}`}
          view={view}
          country={country}
          neighbours={countryView.neighbours.map(({ iso3 }) => iso3)}
          countries={countries}
          places={places}
          onOpen={onOpen}
          onOpenPlace={onOpenPlace}
        />
      </div>
    </div>
  );
}
