import { useMemo, type ReactNode, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { ReportCell, ReportChoice, ReportCountry } from '../../app/reportChoice';
import type { ChangeReport } from '../../app/useReport';
import { getDisplayName } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  describeReportBasis,
  formatFloor,
  hasGoodDirection,
  listCountryClusters,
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
import { PlaceStatus } from '../place/PlaceHeadline';
import { describeCountrySquare } from './countryWords';
import { MoversLists } from './MoversLists';
import { PlaceLinesChart } from './PlaceLinesChart';
import { PlacesTable } from './PlacesTable';
import { ReportHeadline } from './ReportHeadline';
import { ReportWindow } from './ReportWindow';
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
            <ReportWindow
              current={windowYears}
              supported={windows}
              onChange={(chosen) => onChange({ windowYears: chosen })}
            />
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
              <CountrySquares world={world} countries={countries} onOpen={openCountry} />
              {world.method === 'not-averaged' ? (
                <p className="report-no-line">{words.noAverageLine}</p>
              ) : (
                <PlaceLinesChart
                  indicator={indicator}
                  reports={drawn}
                  basePeriod={world.change?.basePeriod ?? null}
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
              <MoversLists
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
