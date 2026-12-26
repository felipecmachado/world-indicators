import type { ReactNode } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { PlacesState } from '../../app/usePlaces';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describeGap,
  describePlaceBasis,
  describePlaceMove,
  describePlaceSpan,
  formatPlaceChange,
  formatPlaceFigure,
  getPlaceName,
  GROUP_IDS,
  isEstimate,
  isPlaceId,
  isPowerId,
  isRegionId,
  isSparse,
  markEstimate,
  WORLD_PLACE,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import '../country/country.css';
import { ArrowIcon, CloseIcon, GlobeIcon, LinkIcon, TableIcon } from '../icons';
import { PendingFigure } from '../pending/PendingFigure';
import { MembersBar } from './MembersBar';
import { PlaceChart } from './PlaceChart';
import { buildGroupRow, buildMemberRows, getBestFirst } from './placeRows';
import { PlaceTable } from './PlaceTable';
import { VerdictMark } from './VerdictMark';
import './place.css';

export interface PlaceSheetProps {
  places: PlacesState;
  countries: CountriesByCode;
  isQuarterlyShown: boolean;
  onOpenCountry: (country: Country) => void;
  onChoose: (place: PlaceId) => void;
  onOpenLedger: () => void;
  onOpenReport: () => void;
  onCopyLink: (() => void) | null;
  onRetry: () => void;
  onClose: () => void;
}

interface ReportPartProps {
  report: PlaceReport;
}

interface PlaceListProps extends ReportPartProps {
  places: PlacesState;
  countries: CountriesByCode;
  onOpenCountry: (country: Country) => void;
  onChoose: (place: PlaceId) => void;
}

interface PlaceStatusProps {
  hasFailed: boolean;
  onRetry: () => void;
}

function PlaceHeadline({ report }: ReportPartProps) {
  const messages = useMessages();
  const { indicator, method, figure, change, verdict } = report;
  const text = figure && formatPlaceFigure(messages, indicator, figure.value);
  const caption = figure && text && `${text.unit} ${messages.inPeriod(figure.period)}`.trim();
  const { estimatedCaption } = method === 'source' ? messages : messages.places;
  return (
    <div>
      {figure && text && caption && (
        <p className="sheet-headline">
          <span className="sheet-value">{text.value}</span>
          <span className="sheet-caption">
            {figure.isEstimate ? estimatedCaption(caption) : caption}
          </span>
          {change && (
            <span className="place-headline-change">
              <strong>
                {markEstimate(
                  messages,
                  formatPlaceChange(messages, indicator, change),
                  isEstimate(change),
                )}
              </strong>{' '}
              {messages.sincePeriod(change.basePeriod)}
            </span>
          )}
        </p>
      )}
      <PlaceVerdict verdict={verdict}>
        {describePlaceMove(messages, report) ?? describeGap(messages, report)}
      </PlaceVerdict>
    </div>
  );
}

interface PlaceVerdictProps {
  verdict: PlaceReport['verdict'];
  children: ReactNode;
}

function PlaceVerdict({ verdict, children }: PlaceVerdictProps) {
  const { places } = useMessages();
  return (
    <div className="place-sentence">
      {verdict && <VerdictMark verdict={verdict} />}
      <p>
        {verdict && <strong>{places.verdicts[verdict]}:</strong>} {children}
      </p>
    </div>
  );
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
  return (
    <PlaceTable
      key={key}
      title={isPowerId(placeId) ? messages.places.countries : messages.places.members}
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

function PlaceStatus({ hasFailed, onRetry }: PlaceStatusProps) {
  const messages = useMessages();
  if (!hasFailed) {
    return (
      <p className="sheet-headline" role="status">
        <span className="sheet-value">
          <PendingFigure />
        </span>
      </p>
    );
  }
  return (
    <div role="alert">
      <p className="sheet-no-data">{messages.dataFailed}</p>
      <button type="button" className="place-action" onClick={onRetry}>
        {messages.tryAgain}
      </button>
    </div>
  );
}

export function PlaceSheet(props: PlaceSheetProps) {
  const { places, countries, isQuarterlyShown, onOpenCountry, onChoose } = props;
  const { onOpenLedger, onOpenReport, onCopyLink, onRetry, onClose } = props;
  const messages = useMessages();
  const { place, chosenYear, memberCount } = places;
  const report = places.getReport(place);
  const name = getPlaceName(messages, place);
  const isWorld = place === WORLD_PLACE;
  const describeSize =
    isWorld || isRegionId(place) ? messages.places.countTerritories : messages.places.groupOf;

  return (
    <aside className="sheet place-sheet" aria-label={name}>
      <div key={place} className="sheet-scroll">
        <header className="sheet-header">
          <div className="sheet-heading">
            <p className="small-caps">
              {memberCount === null ? messages.loading : describeSize(memberCount)}
            </p>
            <h2>{name}</h2>
          </div>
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
        {!report && <PlaceStatus hasFailed={places.hasFailed} onRetry={onRetry} />}
        {report && (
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
              {isWorld
                ? messages.places.openAllInLedger
                : messages.places.openMembersInLedger(report.members.of)}
              <ArrowIcon />
            </button>
            <button type="button" className="place-action" onClick={onOpenReport}>
              <GlobeIcon />
              {messages.report.openPlace(place)}
              <ArrowIcon />
            </button>
            <p className="place-basis">
              {isQuarterlyShown && `${messages.places.yearlyFigures} `}
              {describePlaceBasis(messages, report)}
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
