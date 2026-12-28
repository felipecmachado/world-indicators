import type { ReactNode } from 'react';
import type { ChangeView } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import type { ChosenYear } from '../../app/viewChoice';
import { useMessages, type Messages } from '../../i18n';
import {
  getMode,
  getPeriodLabel,
  getSpanEnds,
  getWhenOptions,
  type ChangeKind,
  type ChangeWindow,
  type FigureKind,
  type FrequencyPair,
  type Indicator,
  type IndicatorMode,
  type IndicatorView,
  type SpanOption,
} from '../../indicators';
import { PauseIcon, PlayIcon } from '../icons';
import { buildGroupRow } from '../place/placeRows';
import { YearSlider } from '../timeline/YearSlider';

export interface WhenChooserProps {
  view: IndicatorView;
  windows: readonly ChangeWindow[];
  chosenYear: ChosenYear | null;
  places: PlacesState;
  isPlaying: boolean;
  canPlay: boolean;
  onTogglePlay: () => void;
  onChooseYear: (year: number) => void;
  onChangeView: ChangeView;
  onClose: () => void;
}

interface YearPartProps {
  chosenYear: ChosenYear;
  windowYears: ChangeWindow | null;
  isPlaying: boolean;
  canPlay: boolean;
  onTogglePlay: () => void;
  onChooseYear: (year: number) => void;
}

interface QuarterPartProps {
  view: IndicatorView;
}

interface ModeOptionProps {
  mode: IndicatorMode;
  current: IndicatorMode;
  label: string;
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

function nameFigure({ bar }: Messages, kind: FigureKind): string {
  return {
    year: bar.figureOfYear,
    latest: bar.latestFigureOnly,
    quarter: bar.figureOfQuarter,
    law: bar.lawOnLastDay,
  }[kind];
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
  { span, withData }: IndicatorView,
  { place, getReport }: PlacesState,
): OptionValues {
  const { bar } = messages;
  if (figure === 'law') return { figure: span.to, change: null };
  if (figure === 'quarter') return { figure: bar.countCountries(withData), change: null };
  const report = getReport(place);
  if (!report) return { figure: null, change: null };
  const { figure: cell, change } = buildGroupRow(messages, report);
  const shown = cell && bar.valueInPlace(cell.text, place);
  return {
    figure: cell && cell.period !== span.to ? `${shown}, ${cell.period}` : shown,
    change: change?.text ?? null,
  };
}

function YearPart(props: YearPartProps) {
  const { chosenYear, windowYears, isPlaying, canPlay, onTogglePlay, onChooseYear } = props;
  const messages = useMessages();
  const { years, year, isLatest } = chosenYear;
  const latest = messages.latestIn(`${years.last}`);
  return (
    <section className="chooser-part">
      <div className="when-year">
        <h3 className="small-caps">{messages.bar.whichYear}</h3>
        {isLatest ? (
          <span>{latest}</span>
        ) : (
          <>
            <span>{year}</span>
            <button type="button" className="when-latest" onClick={() => onChooseYear(years.last)}>
              {latest}
            </button>
          </>
        )}
      </div>
      <div className="when-years">
        {canPlay && (
          <button
            type="button"
            className="years-play"
            aria-label={isPlaying ? messages.pauseYears : messages.playYears}
            onClick={onTogglePlay}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
            {isPlaying ? messages.pauseYears : messages.bar.play}
          </button>
        )}
        <YearSlider chosenYear={chosenYear} windowYears={windowYears} onChooseYear={onChooseYear} />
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

function ModeOption({ mode, current, label, value, isOffered, onChoose }: ModeOptionProps) {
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
      <span className="when-option-name">{label}</span>{' '}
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
  const { view, windows, chosenYear, places, isPlaying, canPlay } = props;
  const { onTogglePlay, onChooseYear, onChangeView, onClose } = props;
  const messages = useMessages();
  const { bar } = messages;
  const { lens, span } = view;
  const { indicator, windowYears } = lens;
  const { figure, hasFigure, change, noChange, spans, frequencies } = getWhenOptions(view, windows);
  const values = readValues(messages, figure, view, places);
  const mode = getMode(lens);
  const { from, to } = getSpanEnds(span);
  const chooseMode = (chosen: IndicatorMode) => onChangeView({ mode: chosen });

  return (
    <>
      {chosenYear && (
        <YearPart
          chosenYear={chosenYear}
          windowYears={windowYears}
          isPlaying={isPlaying}
          canPlay={canPlay}
          onTogglePlay={onTogglePlay}
          onChooseYear={onChooseYear}
        />
      )}
      {figure === 'quarter' && <QuarterPart view={view} />}
      <section className="chooser-part">
        <h3 className="small-caps">{bar.whatToShow}</h3>
        <div className="when-options" role="radiogroup" aria-label={bar.whatToShow}>
          <ModeOption
            mode="level"
            current={mode}
            label={nameFigure(messages, figure)}
            value={values.figure}
            isOffered={hasFigure}
            onChoose={chooseMode}
          />
          <ModeOption
            mode="change"
            current={mode}
            label={nameChange(messages, change)}
            value={values.change}
            isOffered={noChange === null}
            onChoose={chooseMode}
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
