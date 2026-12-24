import { useMemo, type CSSProperties } from 'react';
import type { ChosenYear } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
import type { ChangeWindow } from '../../indicators';
import { PauseIcon, PlayIcon } from '../icons';
import { getShare, listYearTicks } from './yearTicks';
import './timeline.css';

export interface TimelineProps {
  chosenYear: ChosenYear;
  windowYears: ChangeWindow | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onChooseYear: (year: number) => void;
}

interface YearSliderProps {
  chosenYear: ChosenYear;
  valueText: string;
  onChooseYear: (year: number) => void;
}

type ShareStyle = CSSProperties & Record<'--share', number>;

function toShareStyle(share: number): ShareStyle {
  return { '--share': share };
}

function YearSlider({ chosenYear, valueText, onChooseYear }: YearSliderProps) {
  const messages = useMessages();
  const { years, year } = chosenYear;
  const { first, last } = years;
  const ticks = useMemo(() => listYearTicks({ first, last }), [first, last]);

  return (
    <div className="timeline-slider" style={toShareStyle(getShare(years, year))}>
      <div className="timeline-ticks" aria-hidden="true">
        {ticks.map(({ year: tick, share, isLabelled, isMinor }) => (
          <span key={tick} data-minor={isMinor} style={toShareStyle(share)}>
            {isLabelled && <span>{tick}</span>}
          </span>
        ))}
      </div>
      <input
        type="range"
        aria-label={messages.yearShown}
        aria-valuetext={valueText}
        min={first}
        max={last}
        step={1}
        value={year}
        onChange={({ target }) => onChooseYear(target.valueAsNumber)}
      />
    </div>
  );
}

export function Timeline(props: TimelineProps) {
  const { chosenYear, windowYears, isPlaying, onTogglePlay, onChooseYear } = props;
  const messages = useMessages();
  const { year, years } = chosenYear;
  const since = windowYears === null ? null : messages.sincePeriod(`${year - windowYears}`);

  return (
    <section className="timeline panel" aria-label={messages.timeline}>
      <div className="timeline-content">
        <button
          type="button"
          className="timeline-play"
          aria-label={isPlaying ? messages.pauseYears : messages.playYears}
          onClick={onTogglePlay}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <p className="timeline-year">
          <span>{year}</span>
          {since !== null && <span className="timeline-since">{since}</span>}
        </p>
        <YearSlider
          chosenYear={chosenYear}
          valueText={since === null ? `${year}` : `${year}, ${since}`}
          onChooseYear={onChooseYear}
        />
        <button type="button" className="timeline-latest" onClick={() => onChooseYear(years.last)}>
          {messages.latestYear}
        </button>
      </div>
    </section>
  );
}
