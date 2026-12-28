import { useMemo, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { PlacesState } from '../../app/usePlaces';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describeLedgerPeriod,
  describePlaceBasis,
  describeReportBasis,
  formatFloor,
  hasChange,
  hasStatuses,
  isQuarterly,
  listLinePlaces,
  pickMembers,
  PLACE_IDS,
  WORLD_PLACE,
  type IndicatorView,
  type LineSet,
  type MembersReport,
  type PlaceId,
  type PlaceReport,
} from '../../indicators';
import { ArrowIcon } from '../icons';
import { describeSource } from '../legend/describeLegend';
import { LegendHeadline } from '../legend/LegendHeadline';
import { PlaceStatus } from '../place/PlaceHeadline';
import { buildCountryClusters } from '../report/countryClusters';
import { LevelEndsLists } from '../report/LevelEndsLists';
import { MoversLists } from '../report/MoversLists';
import { NamedClusters } from '../report/NamedClusters';
import { describeNoLine } from '../report/noLine';
import { PlaceLinesChart } from '../report/PlaceLinesChart';
import { PlacesTable } from '../report/PlacesTable';
import { ReportHeadline } from '../report/ReportHeadline';
import { StatusChanges } from '../report/StatusChanges';
import { VerdictSquares, type OpenSquare } from '../report/VerdictSquares';
import '../report/report.css';
import '../report/indicator-report.css';
import { ViewFrame } from './ViewFrame';
import './views.css';

export interface SummaryViewProps {
  ref: Ref<HTMLElement>;
  view: IndicatorView;
  yearlyView: IndicatorView | null;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  members: readonly string[];
  places: PlacesState;
  lineSet: LineSet;
  onChooseLines: (lineSet: LineSet) => void;
  onPick: (country: Country, isAdding: boolean) => void;
  onOpenPlace: (place: PlaceId) => void;
  onOpenRanking: () => void;
  onRetry: () => void;
}

interface CountrySquaresProps {
  report: MembersReport;
  countries: CountriesByCode;
  isNamed: boolean;
  onOpen: OpenSquare;
}

interface CountryExtremesProps {
  report: MembersReport;
  chosenYear: string | null;
  countries: CountriesByCode;
  isNamed: boolean;
  onOpen: OpenSquare;
}

const NAMED_LIMIT = 30;
const NO_CODES: readonly string[] = [];
const NO_BANDS: readonly number[] = [];

function CountrySquares({ report, countries, isNamed, onOpen }: CountrySquaresProps) {
  const messages = useMessages();
  const { indicator, members, rows } = report;
  const clusters = useMemo(
    () => buildCountryClusters(messages, report, countries),
    [messages, report, countries],
  );
  const shown = new Set(clusters.flatMap(({ squares }) => squares.map(({ id }) => id)));
  const withoutSquare = rows.flatMap(({ iso3 }) => {
    const country = shown.has(iso3) ? undefined : countries.get(iso3);
    return country ? [getDisplayName(messages.language, country)] : [];
  });
  const note = messages.report.describeSquares({
    ...members,
    missing: isNamed ? 0 : members.missing,
    floor: formatFloor(messages, indicator),
  });
  return (
    <div className="report-verdicts country-squares" data-named={isNamed}>
      {isNamed ? (
        <NamedClusters clusters={clusters} onOpen={onOpen} />
      ) : (
        <VerdictSquares clusters={clusters} onOpen={onOpen} />
      )}
      <p className="report-gaps">{note}</p>
      {isNamed && members.missing > 0 && (
        <p className="report-gaps">
          {messages.noData}: {withoutSquare.join(', ')}
        </p>
      )}
    </div>
  );
}

function CountryExtremes(props: CountryExtremesProps) {
  const { report, chosenYear, countries, isNamed, onOpen } = props;
  const { indicator, windowYears } = report;
  const shared = { report, countries, onOpen };
  if (hasStatuses(indicator)) return <StatusChanges {...shared} chosenYear={chosenYear} />;
  if (isNamed) return null;
  return windowYears !== null && hasChange(indicator) ? (
    <MoversLists {...shared} />
  ) : (
    <LevelEndsLists {...shared} />
  );
}

export function SummaryView(props: SummaryViewProps) {
  const { ref, view, yearlyView, countries, compared, members, places, lineSet } = props;
  const { onChooseLines, onPick, onOpenPlace, onOpenRanking, onRetry } = props;
  const messages = useMessages();
  const { group, indicator, chosenYear, hasFailed, getShownReport } = places;
  const hasCompared = compared.length > 0;
  const isWorld = group === null && !hasCompared;
  const codes = hasCompared ? members : NO_CODES;
  const report = useMemo(
    () => getShownReport(places.place),
    [places.place, getShownReport],
  );
  const shown = useMemo<MembersReport | null>(
    () => (report && codes.length > 0 ? pickMembers(report, codes) : report),
    [report, codes],
  );
  const counted = useMemo(() => shown?.rows.map(({ iso3 }) => iso3), [shown]);
  const everyPlace = useMemo(
    () => (isWorld ? PLACE_IDS.flatMap((placeId) => getShownReport(placeId) ?? []) : []),
    [isWorld, getShownReport],
  );
  const drawn = useMemo(() => {
    const ids: readonly PlaceId[] = group ? [WORLD_PLACE, group] : listLinePlaces(lineSet);
    return hasCompared ? [] : ids.flatMap((id) => getShownReport(id) ?? []);
  }, [group, hasCompared, lineSet, getShownReport]);

  const openCountry: OpenSquare = (iso3, isAdding) => {
    const country = countries.get(iso3);
    if (country) onPick(country, isAdding);
  };

  const describeNotes = (described: PlaceReport): string => {
    if (hasCompared) return yearlyView ? describeSource(messages, yearlyView) : '';
    return isWorld
      ? describeReportBasis(messages, described)
      : describePlaceBasis(messages, described);
  };

  const { name } = messages.indicators[indicator.id];
  const isNamed = !isWorld && shown !== null && shown.rows.length <= NAMED_LIMIT;
  const hasFigures =
    !hasCompared && (report?.figure !== null || !hasStatuses(indicator));
  const noLine = report && describeNoLine(messages, report);

  return (
    <ViewFrame
      ref={ref}
      label={`${messages.bar.views.summary}: ${name}`}
      header={
        <>
          <h2 className="page-heading">
            {name}, {describeLedgerPeriod(messages, yearlyView ?? view)}
          </h2>
          {isQuarterly(view.lens.indicator) && (
            <p className="view-note">{messages.places.yearlyFigures}</p>
          )}
        </>
      }
    >
      <div className="report-scroll">
        {!(report && shown) && <PlaceStatus hasFailed={hasFailed} onRetry={onRetry} />}
        {report && shown && (
          <>
            {yearlyView && (
              <LegendHeadline
                view={yearlyView}
                group={group}
                members={members}
                counted={counted}
                pressed={NO_BANDS}
                report={hasCompared ? null : report}
                countries={countries}
              />
            )}
            <div key={indicator.id} className="indicator-summary" data-named={isNamed}>
              {hasFigures && <ReportHeadline report={report} />}
              <CountrySquares
                report={shown}
                countries={countries}
                isNamed={isNamed}
                onOpen={openCountry}
              />
              {!hasCompared && noLine !== null && <p className="report-no-line">{noLine}</p>}
              {!hasCompared && noLine === null && (
                <PlaceLinesChart
                  indicator={indicator}
                  reports={drawn}
                  group={group}
                  lineSet={lineSet}
                  chosenYear={chosenYear}
                  onChange={onChooseLines}
                  onOpen={onOpenPlace}
                />
              )}
            </div>
            <div className="indicator-details">
              {isWorld && (
                <PlacesTable
                  indicator={indicator}
                  reports={everyPlace}
                  windowYears={report.windowYears}
                  chosenYear={chosenYear}
                  onOpen={onOpenPlace}
                />
              )}
              <CountryExtremes
                report={shown}
                chosenYear={chosenYear}
                countries={countries}
                isNamed={isNamed}
                onOpen={openCountry}
              />
            </div>
            <footer className="report-notes">
              <button type="button" className="report-link" onClick={onOpenRanking}>
                {isWorld
                  ? messages.report.allInLedger
                  : messages.places.openMembersInLedger(shown.members.of)}
                <ArrowIcon />
              </button>
              <p>{describeNotes(report)}</p>
            </footer>
          </>
        )}
      </div>
    </ViewFrame>
  );
}
