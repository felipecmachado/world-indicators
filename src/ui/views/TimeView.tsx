import { useMemo, useState, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { ColourScope } from '../../app/colourScope';
import type { BandSelection } from '../../app/useBandSelection';
import type { PlacesState } from '../../app/usePlaces';
import type { ComparedCountry } from '../../app/useScope';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  describeLedgerPeriod,
  isOutput,
  isQuarterly,
  listLinePlaces,
  WORLD_CODE,
  WORLD_PLACE,
  type ComparisonRow,
  type IndicatorView,
  type LineSet,
  type PlaceId,
  type Series,
} from '../../indicators';
import { ComparedChips } from '../compare/ComparedChips';
import { CompareHistory } from '../compare/CompareHistory';
import { CompareTable } from '../compare/CompareTable';
import { CountryPicker } from '../compare/CountryPicker';
import { CountryRows } from '../compare/CountryRows';
import type { Emphasise, OpenLine } from '../compare/emphasis';
import { CloseIcon } from '../icons';
import { PlaceStatus } from '../place/PlaceHeadline';
import { PlaceLinesChart } from '../report/PlaceLinesChart';
import { describeNoLine } from '../report/noLine';
import '../report/report.css';
import '../report/indicator-report.css';
import '../compare/compare-page.css';
import { ColourChip } from './ColourChip';
import { ViewFrame } from './ViewFrame';
import './views.css';

export interface TimeViewProps {
  ref: Ref<HTMLElement>;
  view: IndicatorView;
  annualSeries: Series | null;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  bands: BandSelection;
  colours: ColourScope | null;
  rows: readonly ComparisonRow[];
  places: PlacesState;
  lineSet: LineSet;
  onChooseLines: (lineSet: LineSet) => void;
  onClose: () => void;
  onAdd: (country: Country) => void;
  onRemove: (country: Country) => void;
  onPick: (country: Country, isAdding: boolean) => void;
  onOpenPlace: (place: PlaceId) => void;
  onRetry: () => void;
}

interface PlaceLinesProps {
  view: IndicatorView;
  places: PlacesState;
  lineSet: LineSet;
  onChooseLines: (lineSet: LineSet) => void;
  onOpenPlace: (place: PlaceId) => void;
  onRetry: () => void;
}

interface CountryLinesProps {
  view: IndicatorView;
  annualSeries: Series | null;
  compared: readonly ComparedCountry[];
  rows: readonly ComparisonRow[];
  places: PlacesState;
  emphasised: string | null;
  onEmphasise: Emphasise;
  onOpen: OpenLine;
}

function PlaceLines(props: PlaceLinesProps) {
  const { view, places, lineSet, onChooseLines, onOpenPlace, onRetry } = props;
  const messages = useMessages();
  const { indicator } = view.lens;
  const { group, chosenYear, hasFailed, getShownReport } = places;
  const reports = useMemo(() => {
    const ids: readonly PlaceId[] = group ? [WORLD_PLACE, group] : listLinePlaces(lineSet);
    return ids.flatMap((id) => getShownReport(id) ?? []);
  }, [group, lineSet, getShownReport]);

  if (isQuarterly(indicator)) {
    return <p className="report-no-line">{messages.bar.quarterlyWorldNote}</p>;
  }
  if (reports.length === 0) return <PlaceStatus hasFailed={hasFailed} onRetry={onRetry} />;
  const noLine = describeNoLine(messages, reports[0]);
  if (noLine !== null) return <p className="report-no-line">{noLine}</p>;
  return (
    <PlaceLinesChart
      indicator={indicator}
      reports={reports}
      group={group}
      lineSet={lineSet}
      chosenYear={chosenYear}
      onChange={onChooseLines}
      onOpen={onOpenPlace}
    />
  );
}

function CountryLines(props: CountryLinesProps) {
  const { view, annualSeries, compared, rows, places, emphasised, onEmphasise, onOpen } = props;
  const { indicator } = view.lens;
  const isByQuarter = isQuarterly(indicator);
  const series = isByQuarter ? view.series : annualSeries;
  const hasWorld = compared.length === 1 && !isByQuarter && !isOutput(indicator);
  const world = hasWorld ? (places.getShownReport(WORLD_PLACE)?.history ?? null) : null;
  return (
    <div className="compare-page">
      {series ? (
        <CompareHistory
          view={view}
          series={series}
          world={world}
          compared={compared}
          emphasised={emphasised}
          onEmphasise={onEmphasise}
          onOpen={onOpen}
        />
      ) : (
        <div className="compare-history">
          <div className="compare-frame" />
        </div>
      )}
      <CountryRows rows={rows} compared={compared} onEmphasise={onEmphasise} onOpen={onOpen} />
      <CompareTable rows={rows} compared={compared} />
    </div>
  );
}

export function TimeView(props: TimeViewProps) {
  const { ref, view, annualSeries, countries, compared, rows, places, lineSet } = props;
  const { bands, colours } = props;
  const { onChooseLines, onClose, onAdd, onRemove, onPick, onOpenPlace, onRetry } = props;
  const messages = useMessages();
  const { bar } = messages;
  const [emphasised, setEmphasised] = useState<string | null>(null);
  const { name } = messages.indicators[view.lens.indicator.id];
  const hasCompared = compared.length > 0;
  const lines = colours?.lines ?? compared;
  const picker = <CountryPicker countries={countries} compared={compared} onPick={onAdd} />;

  const openLine: OpenLine = (iso3, isAdding) => {
    if (iso3 === WORLD_CODE) {
      onOpenPlace(WORLD_PLACE);
      return;
    }
    const country = countries.get(iso3);
    if (country) onPick(country, isAdding);
  };

  return (
    <ViewFrame
      ref={ref}
      label={`${bar.views.time}: ${name}`}
      header={
        <>
          <h2 className="page-heading">
            {name}, {describeLedgerPeriod(messages, view)}
          </h2>
          {hasCompared && (
            <button
              type="button"
              className="full-page-close"
              aria-label={messages.closeComparison}
              title={messages.closeComparison}
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          )}
          {hasCompared ? (
            <ComparedChips compared={compared} onRemove={onRemove} onEmphasise={setEmphasised}>
              {picker}
            </ComparedChips>
          ) : (
            <>
              <ColourChip bands={bands} />
              {picker}
              <p className="view-note">
                {colours === null
                  ? bar.pickForLine
                  : colours.codes.length > lines.length &&
                    bar.firstLines(lines.length, colours.codes.length)}
              </p>
            </>
          )}
        </>
      }
    >
      {lines.length > 0 && (
        <CountryLines
          view={view}
          annualSeries={annualSeries}
          compared={lines}
          rows={rows}
          places={places}
          emphasised={emphasised}
          onEmphasise={setEmphasised}
          onOpen={openLine}
        />
      )}
      {colours !== null && lines.length === 0 && (
        <p className="report-no-line">{bar.noColourCountries}</p>
      )}
      {lines.length === 0 && colours === null && (
        <div className="time-lines">
          <PlaceLines
            view={view}
            places={places}
            lineSet={lineSet}
            onChooseLines={onChooseLines}
            onOpenPlace={onOpenPlace}
            onRetry={onRetry}
          />
        </div>
      )}
    </ViewFrame>
  );
}
