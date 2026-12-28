import type { RefObject } from 'react';
import type { ChosenYear } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
import type { ChangeWindow } from '../../indicators';
import { CloseIcon, PauseIcon, PlayIcon } from '../icons';
import { YearSlider } from './YearSlider';
import './timeline.css';

export interface TimelineProps {
  playButton: RefObject<HTMLButtonElement | null>;
  chosenYear: ChosenYear;
  windowYears: ChangeWindow | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onChooseYear: (year: number) => void;
  onClose: () => void;
}

export function Timeline(props: TimelineProps) {
  const { playButton, chosenYear, windowYears, isPlaying } = props;
  const { onTogglePlay, onChooseYear, onClose } = props;
  const messages = useMessages();
  const { year } = chosenYear;

  return (
    <section className="timeline panel" aria-label={messages.timeline}>
      <div className="timeline-content">
        <button
          ref={playButton}
          type="button"
          className="years-play"
          aria-label={isPlaying ? messages.pauseYears : messages.playYears}
          aria-keyshortcuts="Space"
          onClick={onTogglePlay}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
          <span className="years-play-text">
            {isPlaying ? messages.pauseYears : messages.bar.play}
          </span>
        </button>
        <p className="timeline-year">
          <span>{year}</span>
          {windowYears !== null && (
            <span className="timeline-since">{messages.sincePeriod(`${year - windowYears}`)}</span>
          )}
        </p>
        <YearSlider chosenYear={chosenYear} windowYears={windowYears} onChooseYear={onChooseYear} />
        <button
          type="button"
          className="timeline-close"
          aria-label={messages.bar.closeYears}
          title={messages.bar.closeYears}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
    </section>
  );
}
