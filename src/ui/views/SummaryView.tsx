import { useMemo, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { ColourScope } from '../../app/colourScope';
import type { PeersPage } from '../../app/peersPage';
import type { SelectedCountry } from '../../app/useAtlas';
import type { BandSelection } from '../../app/useBandSelection';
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
  PLACE_IDS,
  readMembers,
  WORLD_PLACE,
  type IndicatorView,
  type LineSet,
  type MembersReport,
  type PeerListId,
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
import { ColourChip } from './ColourChip';
import { CountrySummary } from './CountrySummary';
import { ViewFrame } from './ViewFrame';
import './views.css';

export interface SummaryViewProps {
  ref: Ref<HTMLElement>;
  view: IndicatorView;
  yearlyView: IndicatorView | null;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  members: readonly string[];
  bands: BandSelection;
  colours: ColourScope | null;
  onlyCountry: SelectedCountry | null;
  peersPage: PeersPage | null;
  places: PlacesState;
  lineSet: LineSet;
  onChooseLines: (lineSet: LineSet) => void;
  onPick: (country: Country, isAdding: boolean) => void;
  onChoosePeerList: (list: PeerListId) => void;
  onAddPeer: (country: Country) => void;
  onRemovePeer: (country: Country) => void;
  onSeePeersOverTime: () => void;
  onOpenPlace: (place: PlaceId) => void;
  onOpenRanking: () => void;
  onClose: () => void;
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
      {note !== '' && <p className="report-gaps">{note}</p>}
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

function alignMembers(report: PlaceReport, view: IndicatorView | null): PlaceReport {
  return view ? { ...report, ...readMembers(view, report.rows.map(({ iso3 }) => iso3)) } : report;
}

export function SummaryView(props: SummaryViewProps) {
  const { ref, view, yearlyView, countries, compared, members, places, lineSet } = props;
  const { bands, colours, onlyCountry, peersPage } = props;
  const { onChoosePeerList, onAddPeer, onRemovePeer, onSeePeersOverTime } = props;
  const { onChooseLines, onPick, onOpenPlace, onOpenRanking, onClose, onRetry } = props;
  const messages = useMessages();
  const { group, indicator, chosenYear, hasFailed, getShownReport } = places;
  const hasCompared = compared.length > 0;
  const isListed = hasCompared || colours !== null;
  const isWorld = group === null && !isListed;
  const codes = colours?.codes ?? (hasCompared ? members : null);
  const report = useMemo(() => {
    const found = getShownReport(places.place);
    return found && alignMembers(found, yearlyView);
  }, [places.place, getShownReport, yearlyView]);
  const shown = useMemo<MembersReport | null>(
    () => (codes && yearlyView ? readMembers(yearlyView, codes) : report),
    [report, codes, yearlyView],
  );
  const everyPlace = useMemo(
    () =>
      isWorld
        ? PLACE_IDS.flatMap((placeId) => {
            const found = getShownReport(placeId);
            return found ? [alignMembers(found, yearlyView)] : [];
          })
        : [],
    [isWorld, getShownReport, yearlyView],
  );
  const drawn = useMemo(() => {
    const ids: readonly PlaceId[] = group ? [WORLD_PLACE, group] : listLinePlaces(lineSet);
    return isListed ? [] : ids.flatMap((id) => getShownReport(id) ?? []);
  }, [group, isListed, lineSet, getShownReport]);

  const openCountry: OpenSquare = (iso3, isAdding) => {
    const country = countries.get(iso3);
    if (country) onPick(country, isAdding);
  };

  const describeNotes = (described: PlaceReport): string => {
    if (isListed) return yearlyView ? describeSource(messages, yearlyView) : '';
    return isWorld
      ? describeReportBasis(messages, described)
      : describePlaceBasis(messages, described);
  };

  const { name } = messages.indicators[indicator.id];
  const isNamed = !isWorld && shown !== null && shown.rows.length <= NAMED_LIMIT;
  const hasFigures =
    !isListed && (report?.figure !== null || !hasStatuses(indicator));
  const noLine = report && describeNoLine(messages, report);
  const isOnScale = colours === null || yearlyView === view;
  const hasSummary = !onlyCountry && shown !== null && shown.rows.length > 0;
  const headline = report && shown && yearlyView && (isOnScale || shown.rows.length > 0) && (
    <LegendHeadline
      view={yearlyView}
      group={isOnScale ? group : null}
      members={isOnScale ? members : shown.rows.map(({ iso3 }) => iso3)}
      pressed={isOnScale ? bands.indexes : NO_BANDS}
      report={isListed ? null : report}
      countries={countries}
    />
  );

  return (
    <ViewFrame
      ref={ref}
      label={`${messages.bar.views.summary}: ${name}`}
      onClose={onClose}
      header={
        <>
          <h2 className="page-heading">
            {name}, {describeLedgerPeriod(messages, yearlyView ?? view)}
          </h2>
          <ColourChip bands={bands} />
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
            {!hasSummary && headline}
            {isListed && shown.rows.length === 0 && (
              <p className="report-no-line">{messages.bar.noColourCountries}</p>
            )}
            {yearlyView && onlyCountry && (
              <CountrySummary
                view={yearlyView}
                selected={onlyCountry}
                peersPage={peersPage}
                countries={countries}
                places={places}
                onChoosePeerList={onChoosePeerList}
                onAddPeer={onAddPeer}
                onRemovePeer={onRemovePeer}
                onSeePeersOverTime={onSeePeersOverTime}
                onOpen={openCountry}
                onOpenPlace={onOpenPlace}
              />
            )}
            {hasSummary && (
              <>
                <div key={indicator.id} className="indicator-summary" data-named={isNamed}>
                  <div className="indicator-lead">
                    {headline}
                    <div className="indicator-figures">
                      {hasFigures && <ReportHeadline report={report} />}
                      <CountrySquares
                        report={shown}
                        countries={countries}
                        isNamed={isNamed}
                        onOpen={openCountry}
                      />
                    </div>
                  </div>
                  {!isListed && noLine !== null && <p className="report-no-line">{noLine}</p>}
                  {!isListed && noLine === null && (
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
              </>
            )}
            <footer className="report-notes">
              {hasSummary && (
                <button type="button" className="report-link" onClick={onOpenRanking}>
                  {isWorld
                    ? messages.report.allInLedger
                    : messages.places.openMembersInLedger(shown.members.of)}
                  <ArrowIcon />
                </button>
              )}
              <p>{describeNotes(report)}</p>
            </footer>
          </>
        )}
      </div>
    </ViewFrame>
  );
}
