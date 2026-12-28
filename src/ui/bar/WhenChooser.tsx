import type { ReactNode } from 'react';
import type { FactsById } from '../../app/atlasData';
import type { ChangeView } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import type { YearControls } from '../../app/usePlayback';
import type { ChosenYear } from '../../app/viewChoice';
import { useMessages, type Messages } from '../../i18n';
import {
  describeFigureOption,
  getMode,
  getPeriodLabel,
  getSpanEnds,
  getWhenOptions,
  isPastFigure,
  type ChangeKind,
  type ChangeWindow,
  type FigureKind,
  type FrequencyPair,
  type Indicator,
  type IndicatorMode,
  type IndicatorView,
  type PeriodSpan,
  type SpanOption,
} from '../../indicators';
import { PauseIcon, PlayIcon } from '../icons';
import { buildGroupRow } from '../place/placeRows';
import { YearSlider } from '../timeline/YearSlider';

export interface WhenChooserProps {
  view: IndicatorView;
  facts: FactsById;
  windows: readonly ChangeWindow[];
  chosenYear: ChosenYear | null;
  places: PlacesState;
  isPlaying: boolean;
  onTogglePlay: () => void;
  yearControls: YearControls;
  onChangeView: ChangeView;
  onClose: () => void;
}

interface YearPartProps {
  chosenYear: ChosenYear;
  windowYears: ChangeWindow | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  yearControls: YearControls;
}

interface QuarterPartProps {
  view: IndicatorView;
}

interface ModeOptionProps {
  mode: IndicatorMode;
  current: IndicatorMode;
  label: string;
  period?: string | null;
  value: string | null;
  isOffered: boolean;
  onChoose: (mode: IndicatorMode) => void;
}

interface SpanButtonsProps {
  kind: ChangeKind;
  spans: readonly SpanOption[];
  current: ChangeWindow;
  onChoose: (windowYears: ChangeWindow) => void;
}

interface FrequencyPartProps {
  frequencies: FrequencyPair;
  current: Indicator;
  onChoose: (indicator: Indicator) => void;
}

interface ReasonProps {
  question: string;
  children: ReactNode;
}

interface OptionValues {
  figure: string | null;
  change: string | null;
}

function nameChange({ bar }: Messages, kind: ChangeKind): string {
  return {
    'since-year': bar.changeSinceYear,
    'over-years': bar.changeOverYears,
    'on-year-earlier': bar.changeOnYearEarlier,
  }[kind];
}

function readValues(
  messages: Messages,
  figure: FigureKind,
  view: IndicatorView,
  latest: PeriodSpan | null,
  { place, getReport, getLatestReport }: PlacesState,
): OptionValues {
  const { bar } = messages;
  if (figure === 'law') return { figure: null, change: null };
  if (figure === 'quarter') return { figure: bar.countCountries(view.withData), change: null };
  const isPast = isPastFigure(view);
  const report = getReport(place);
  const figureReport = isPast ? report : getLatestReport(place);
  const cell = figureReport && buildGroupRow(messages, figureReport).figure;
  const shown = cell && bar.valueInPlace(cell.text, place);
  const year = isPast ? view.span.to : latest?.to;
  return {
    figure: cell && cell.period !== year ? `${shown}, ${cell.period}` : shown,
    change: (report && buildGroupRow(messages, report).change?.text) ?? null,
  };
}

function YearPart(props: YearPartProps) {
  const { chosenYear, windowYears, isPlaying, onTogglePlay, yearControls } = props;
  const messages = useMessages();
  const { years, year, isLatest } = chosenYear;
  return (
    <section className="chooser-part">
      <div className="when-year">
        <h3 className="small-caps">{messages.bar.whichYear}</h3>
        <span>{year}</span>
      </div>
      <div className="when-years">
        <YearSlider chosenYear={chosenYear} windowYears={windowYears} yearControls={yearControls} />
        <button
          type="button"
          className="years-play"
          aria-label={isPlaying ? messages.pauseYears : messages.playYears}
          onClick={onTogglePlay}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
          {isPlaying ? messages.pauseYears : messages.bar.play}
        </button>
        <button
          type="button"
          className="when-span when-latest"
          aria-label={messages.latestIn(`${years.last}`)}
          aria-pressed={isLatest}
          onClick={() => yearControls.goTo(years.last)}
        >
          {messages.bar.latest}
        </button>
      </div>
    </section>
  );
}

function QuarterPart({ view: { span } }: QuarterPartProps) {
  const messages = useMessages();
  const { bar } = messages;
  const { from, to } = getSpanEnds(span);
  return (
    <section className="chooser-part">
      <h3 className="small-caps">{bar.whichQuarter}</h3>
      <p className="when-quarters">
        {bar.latestQuarters(getPeriodLabel(messages, from), getPeriodLabel(messages, to))}
      </p>
      <p className="chooser-note">{bar.quartersNote}</p>
    </section>
  );
}

function ModeOption(props: ModeOptionProps) {
  const { mode, current, label, period = null, value, isOffered, onChoose } = props;
  const { bar } = useMessages();
  return (
    <label className="when-option" data-offered={isOffered}>
      <input
        type="radio"
        name="when-mode"
        checked={mode === current}
        disabled={!isOffered}
        onChange={() => onChoose(mode)}
      />
      <span className="when-option-name">
        {label}
        {period !== null && <small>, {period}</small>}
      </span>{' '}
      <span className="when-option-value">{isOffered ? value : bar.notHere}</span>
    </label>
  );
}

function SpanButtons({ kind, spans, current, onChoose }: SpanButtonsProps) {
  const { bar } = useMessages();
  const isComplete = spans.every(({ isOffered }) => isOffered);
  const hasYears = kind === 'since-year';
  return (
    <>
      <div
        className="when-spans"
        role="group"
        aria-label={hasYears ? bar.startYears : bar.spans}
      >
        {spans.map(({ windowYears, startYear, isOffered }) => (
          <button
            key={windowYears}
            type="button"
            className="when-span"
            aria-pressed={windowYears === current}
            disabled={!isOffered}
            onClick={() => onChoose(windowYears)}
          >
            {startYear ?? bar.countYears(windowYears)}
          </button>
        ))}
      </div>
      {!isComplete && <p className="chooser-note">{bar.shortSpansNote}</p>}
      {!hasYears && <p className="chooser-note">{bar.ownYearsNote}</p>}
      {isComplete && hasYears && <p className="chooser-note">{bar.startYearsNote}</p>}
    </>
  );
}

function Reason({ question, children }: ReasonProps) {
  return (
    <p className="when-reason">
      <strong>{question}</strong> {children}
    </p>
  );
}

function FrequencyPart({ frequencies, current, onChoose }: FrequencyPartProps) {
  const messages = useMessages();
  const options = [
    { label: messages.annual, indicator: frequencies.annual },
    { label: messages.quarterly, indicator: frequencies.quarterly },
  ];
  return (
    <section className="chooser-part">
      <h3 className="small-caps">{messages.bar.frequency}</h3>
      <div className="when-frequencies" role="group" aria-label={messages.bar.frequency}>
        {options.map(({ label, indicator }) => (
          <button
            key={indicator.id}
            type="button"
            className="when-span"
            aria-pressed={indicator.id === current.id}
            onClick={() => onChoose(indicator)}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

export function WhenChooser(props: WhenChooserProps) {
  const { view, facts, windows, chosenYear, places, isPlaying } = props;
  const { onTogglePlay, yearControls, onChangeView, onClose } = props;
  const messages = useMessages();
  const { bar } = messages;
  const { lens, span } = view;
  const { indicator, windowYears } = lens;
  const { figure, hasFigure, change, noChange, spans, frequencies } = getWhenOptions(view, windows);
  const latest = facts.get(indicator.id)?.span ?? null;
  const option = describeFigureOption(messages, view, latest);
  const values = readValues(messages, figure, view, latest, places);
  const mode = getMode(lens);
  const { from, to } = getSpanEnds(span);

  return (
    <>
      {chosenYear && (
        <YearPart
          chosenYear={chosenYear}
          windowYears={windowYears}
          isPlaying={isPlaying}
          onTogglePlay={onTogglePlay}
          yearControls={yearControls}
        />
      )}
      {figure === 'quarter' && <QuarterPart view={view} />}
      <section className="chooser-part">
        <h3 className="small-caps">{bar.whatToShow}</h3>
        <div className="when-options" role="radiogroup" aria-label={bar.whatToShow}>
          <ModeOption
            mode="level"
            current={mode}
            label={option.name}
            period={option.period}
            value={values.figure}
            isOffered={hasFigure}
            onChoose={(chosen) => onChangeView({ mode: chosen, year: null })}
          />
          <ModeOption
            mode="change"
            current={mode}
            label={nameChange(messages, change)}
            value={values.change}
            isOffered={noChange === null}
            onChoose={(chosen) => onChangeView({ mode: chosen })}
          />
        </div>
        {windowYears !== null && spans.length > 0 && (
          <SpanButtons
            kind={change}
            spans={spans}
            current={windowYears}
            onChoose={(chosen) => onChangeView({ windowYears: chosen })}
          />
        )}
        {windowYears === null && figure === 'latest' && from !== to && (
          <p className="chooser-note">{bar.latestOfEach(from, to)}</p>
        )}
        {figure === 'quarter' && <p className="chooser-note">{bar.yearlyPlacesNote}</p>}
        {!hasFigure && <Reason question={bar.whyNoFigure}>{bar.indexReason}</Reason>}
        {noChange && (
          <Reason question={bar.whyNoChange}>{bar.noChangeReasons[noChange]}</Reason>
        )}
      </section>
      {frequencies && (
        <FrequencyPart
          frequencies={frequencies}
          current={indicator}
          onChoose={(chosen) => onChangeView({ indicator: chosen })}
        />
      )}
      <button type="button" className="chooser-show" onClick={onClose}>
        {bar.show}
      </button>
    </>
  );
}
