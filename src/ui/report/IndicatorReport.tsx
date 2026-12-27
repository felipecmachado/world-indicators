import { useMemo, type ReactNode, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { ReportCell, ReportChoice, ReportCountry } from '../../app/reportChoice';
import type { ChangeReport } from '../../app/useReport';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  countStatuses,
  describeReportBasis,
  formatFloor,
  hasChange,
  hasGoodDirection,
  hasStatuses,
  listCountryClusters,
  listLevelBands,
  listLinePlaces,
  PLACE_IDS,
  WORLD_PLACE,
  type ChangeWindow,
  type Indicator,
  type PlaceReport,
  type PlaceReports,
} from '../../indicators';
import '../bottom-panel/bottom-panel.css';
import { FullPage } from '../full-page/FullPage';
import { LevelCounts } from '../place/LevelCounts';
import { StatusCounts } from '../status/StatusCounts';
import { PlaceStatus } from '../place/PlaceHeadline';
import { describeCountryLevel, describeCountrySquare } from './countryWords';
import { LevelEndsLists } from './LevelEndsLists';
import { MoversLists } from './MoversLists';
import { PlaceLinesChart } from './PlaceLinesChart';
import { PlacesTable } from './PlacesTable';
import { ReportHeadline } from './ReportHeadline';
import { ReportWindow } from './ReportWindow';
import { StatusChanges } from './StatusChanges';
import { VerdictSquares, type SquareCluster } from './VerdictSquares';
import './report.css';
import './indicator-report.css';

export interface IndicatorReportProps {
  backButton: Ref<HTMLButtonElement>;
  indicator: Indicator;
  isQuarterlyShown: boolean;
  picker: ReactNode;
  report: ReportChoice;
  windows: readonly ChangeWindow[];
  reports: PlaceReports | null;
  countries: CountriesByCode;
  hasFailed: boolean;
  onChange: ChangeReport;
  onOpenPlace: (cell: ReportCell) => void;
  onOpenCountry: (country: ReportCountry) => void;
  onOpenLedger: (indicator: Indicator) => void;
  onRetry: () => void;
  onBack: () => void;
}

interface CountrySquaresProps {
  world: PlaceReport;
  countries: CountriesByCode;
  onOpen: (iso3: string) => void;
}

function CountrySquares({ world, countries, onOpen }: CountrySquaresProps) {
  const messages = useMessages();
  const { indicator, windowYears, members } = world;
  const clusters = useMemo(
    () =>
      listCountryClusters(world).map(({ id, members: listed }): SquareCluster => ({
        verdict: id === 'belowFloor' ? null : id,
        isJudged: id === 'belowFloor' || hasGoodDirection(indicator),
        squares: listed.flatMap((member) => {
          const country = countries.get(member.iso3);
          if (!country || windowYears === null) return [];
          const name = getDisplayName(messages.language, country);
          return [
            {
              id: member.iso3,
              text: describeCountrySquare(messages, { indicator, windowYears, name, member }),
            },
          ];
        }),
      })),
    [messages, world, indicator, windowYears, countries],
  );
  return (
    <div className="report-verdicts country-squares">
      <VerdictSquares clusters={clusters} onOpen={onOpen} />
      <p className="report-gaps">
        {messages.report.describeSquares({
          ...members,
          floor: formatFloor(messages, indicator),
        })}
      </p>
    </div>
  );
}

function StatusSquares({ world, countries, onOpen }: CountrySquaresProps) {
  const messages = useMessages();
  const { indicator, rows, members } = world;
  const counts = countStatuses(indicator, rows.map(({ level }) => level?.value ?? null));
  const { compare } = new Intl.Collator(messages.locale);
  const clusters = counts
    .map(({ status, color }, position): SquareCluster => ({
      verdict: null,
      isJudged: true,
      color,
      squares: rows
        .filter(({ level }) => level?.value === position)
        .flatMap(({ iso3 }) => {
          const country = countries.get(iso3);
          if (!country) return [];
          const name = getDisplayName(messages.language, country);
          return [{ id: iso3, text: `${name}: ${messages.statuses.names[status]}` }];
        })
        .toSorted((a, b) => compare(a.text, b.text)),
    }))
    .filter(({ squares }) => squares.length > 0);
  return (
    <div className="report-verdicts country-squares">
      <VerdictSquares clusters={clusters} onOpen={onOpen} />
      <StatusCounts counts={counts} />
      <p className="report-gaps">{messages.report.describeSquares({ ...members, floor: '' })}</p>
    </div>
  );
}

function LevelSquares({ world, countries, onOpen }: CountrySquaresProps) {
  const messages = useMessages();
  const { indicator, members } = world;
  const bands = listLevelBands(world);
  const clusters = bands
    .filter(({ count }) => count > 0)
    .map(({ color, members: listed }): SquareCluster => ({
      verdict: null,
      isJudged: true,
      color,
      squares: listed.flatMap(({ iso3, level }) => {
        const country = countries.get(iso3);
        if (!country || !level) return [];
        const name = getDisplayName(messages.language, country);
        return [{ id: iso3, text: describeCountryLevel(messages, indicator, name, level) }];
      }),
    }));
  return (
    <div className="report-verdicts country-squares">
      <VerdictSquares clusters={clusters} onOpen={onOpen} />
      <LevelCounts indicator={indicator} bands={bands} />
      <p className="report-gaps">{messages.report.describeSquares({ ...members, floor: '' })}</p>
    </div>
  );
}

function pickParts(indicator: Indicator): readonly [typeof CountrySquares, typeof MoversLists] {
  if (hasStatuses(indicator)) return [StatusSquares, StatusChanges];
  return hasChange(indicator) ? [CountrySquares, MoversLists] : [LevelSquares, LevelEndsLists];
}

export function IndicatorReport(props: IndicatorReportProps) {
  const { backButton, indicator, isQuarterlyShown, picker, report, windows, reports } = props;
  const { countries, hasFailed, onChange, onOpenPlace, onOpenCountry, onOpenLedger } = props;
  const { windowYears, lineSet } = report;
  const messages = useMessages();
  const words = messages.report;
  const places = useMemo(
    () =>
      PLACE_IDS.flatMap(
        (placeId) =>
          reports?.getReport({ indicator, placeId, windowYears, chosenYear: null }) ?? [],
      ),
    [reports, indicator, windowYears],
  );
  const drawn = useMemo(() => {
    const ids = listLinePlaces(lineSet);
    return places.filter(({ placeId }) => ids.includes(placeId));
  }, [places, lineSet]);
  const world = places.at(0);
  const [Squares, Movers] = pickParts(indicator);
  const noAverage = world?.method === 'not-averaged' ? words.noAverageLine : null;
  const noLine = hasChange(indicator) ? noAverage : words.noChangeLine;
  const openCountry = (iso3: string) => onOpenCountry({ indicator, iso3 });

  return (
    <FullPage
      backButton={backButton}
      label={`${words.title}: ${messages.indicators[indicator.id].name}`}
      header={
        <>
          <h2 className="bottom-panel-title">{words.title}</h2>
          {picker}
          <div className="report-options">
            {hasChange(indicator) && (
              <ReportWindow
                current={windowYears}
                supported={windows}
                onChange={(chosen) => onChange({ windowYears: chosen })}
              />
            )}
          </div>
        </>
      }
      onBack={props.onBack}
    >
      <div className="report-scroll">
        {!world && <PlaceStatus hasFailed={hasFailed} onRetry={props.onRetry} />}
        {world && (
          <>
            <div key={indicator.id} className="indicator-summary">
              <ReportHeadline report={world} />
              <Squares world={world} countries={countries} onOpen={openCountry} />
              {noLine ? (
                <p className="report-no-line">{noLine}</p>
              ) : (
                <PlaceLinesChart
                  indicator={indicator}
                  reports={drawn}
                  lineSet={lineSet}
                  onChange={(chosen) => onChange({ lineSet: chosen })}
                />
              )}
            </div>
            <div className="indicator-details">
              <PlacesTable
                indicator={indicator}
                reports={places}
                windowYears={windowYears}
                onOpen={(place) => onOpenPlace({ indicator, place })}
              />
              <Movers
                world={world}
                countries={countries}
                onOpen={openCountry}
                onOpenLedger={() => onOpenLedger(indicator)}
              />
            </div>
            <footer className="report-notes">
              <p>
                {isQuarterlyShown && `${messages.places.yearlyFigures} `}
                {describeReportBasis(messages, world)}
              </p>
              <button
                type="button"
                className="report-link"
                onClick={() => onChange({ view: 'place', place: WORLD_PLACE })}
              >
                {words.openPlace(WORLD_PLACE)}
              </button>
            </footer>
          </>
        )}
      </div>
    </FullPage>
  );
}
