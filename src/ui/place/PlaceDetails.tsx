import type { CountriesByCode } from '../../app/atlasData';
import type { PlacesState } from '../../app/usePlaces';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describePlaceBasis,
  describePlaceSpan,
  GROUP_IDS,
  hasChange,
  hasLevelMap,
  hasStatuses,
  isPlaceId,
  isPowerId,
  isSparse,
  WORLD_PLACE,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import { ArrowIcon, TableIcon } from '../icons';
import { StatusTable } from '../status/StatusTable';
import { MembersBar } from './MembersBar';
import { PlaceChart } from './PlaceChart';
import { PlaceHeadline, PlaceStatus } from './PlaceHeadline';
import { buildGroupRow, buildMemberRows, getBestFirst } from './placeRows';
import { PlaceTable } from './PlaceTable';
import './place.css';

export interface PlaceDetailsProps {
  places: PlacesState;
  countries: CountriesByCode;
  isQuarterlyShown: boolean;
  onOpenCountry: (country: Country) => void;
  onChoose: (place: PlaceId) => void;
  onOpenLedger: () => void;
  onRetry: () => void;
}

interface PlaceListProps {
  report: PlaceReport;
  places: PlacesState;
  countries: CountriesByCode;
  onOpenCountry: (country: Country) => void;
  onChoose: (place: PlaceId) => void;
}

function PlaceList({ report, places, countries, onOpenCountry, onChoose }: PlaceListProps) {
  const messages = useMessages();
  const { indicator, windowYears, figure, change, members, placeId } = report;
  const isLatestOnly = isSparse(indicator);
  const period = isLatestOnly ? null : (figure?.period ?? members.year);
  const span = describePlaceSpan(messages, report);
  const changeLabel = `${span.charAt(0).toUpperCase()}${span.slice(1)}`;
  const shared = {
    period,
    basePeriod:
      isLatestOnly || members.year === null || windowYears === null
        ? null
        : (change?.basePeriod ?? `${Number(members.year) - windowYears}`),
    figureLabel: period ?? messages.places.latest,
    changeLabel,
    hasFigure: hasLevelMap(indicator),
    hasChange: hasChange(indicator),
  };
  const key = `${indicator.id}-${placeId}`;

  if (placeId === WORLD_PLACE) {
    const rows = GROUP_IDS.flatMap((id) => {
      const group = places.getReport(id);
      return group ? [buildGroupRow(messages, group)] : [];
    });
    return (
      <PlaceTable
        key={key}
        title={messages.places.groups}
        nameLabel={messages.places.group}
        rows={rows}
        openingSort={null}
        onOpen={(id) => isPlaceId(id) && onChoose(id)}
        {...shared}
      />
    );
  }
  const title = isPowerId(placeId) ? messages.places.countries : messages.places.members;
  if (hasStatuses(indicator) && members.year !== null) {
    return (
      <StatusTable
        title={`${title}, ${members.year}`}
        indicator={indicator}
        series={report.series}
        year={members.year}
        codes={report.rows.map(({ iso3 }) => iso3)}
        selected={null}
        countries={countries}
        onOpen={onOpenCountry}
      />
    );
  }
  return (
    <PlaceTable
      key={key}
      title={title}
      nameLabel={messages.country}
      rows={buildMemberRows(messages, report, countries)}
      openingSort={getBestFirst(indicator)}
      onOpen={(iso3) => {
        const country = countries.get(iso3);
        if (country) onOpenCountry(country);
      }}
      {...shared}
    />
  );
}

export function PlaceDetails(props: PlaceDetailsProps) {
  const { places, countries, isQuarterlyShown, onOpenCountry, onChoose } = props;
  const { onOpenLedger, onRetry } = props;
  const messages = useMessages();
  const { place, chosenYear } = places;
  const report = places.getReport(place);
  if (!report) return <PlaceStatus hasFailed={places.hasFailed} onRetry={onRetry} />;
  return (
    <>
      <PlaceHeadline report={report} />
      <PlaceChart
        key={places.indicator.id}
        report={report}
        world={places.getReport(WORLD_PLACE)}
        chosenYear={chosenYear}
      />
      <MembersBar report={report} />
      <PlaceList
        report={report}
        places={places}
        countries={countries}
        onOpenCountry={onOpenCountry}
        onChoose={onChoose}
      />
      <button type="button" className="place-action" onClick={onOpenLedger}>
        <TableIcon />
        {place === WORLD_PLACE
          ? messages.places.openAllInLedger
          : messages.places.openMembersInLedger(report.members.of)}
        <ArrowIcon />
      </button>
      <p className="place-basis">
        {isQuarterlyShown && `${messages.places.yearlyFigures} `}
        {describePlaceBasis(messages, report)}
      </p>
    </>
  );
}
