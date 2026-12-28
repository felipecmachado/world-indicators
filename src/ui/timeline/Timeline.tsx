import type { RefObject } from 'react';
import type { YearControls } from '../../app/usePlayback';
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
  yearControls: YearControls;
  onClose: () => void;
}

export function Timeline(props: TimelineProps) {
  const { playButton, chosenYear, windowYears, isPlaying } = props;
  const { onTogglePlay, yearControls, onClose } = props;
  const messages = useMessages();
  const { year } = chosenYear;
  const playLabel = isPlaying ? messages.pauseYears : messages.playYears;

  return (
    <section className="timeline panel" aria-label={messages.timeline}>
      <div className="timeline-content">
        <button
          ref={playButton}
          type="button"
          className="years-play"
          aria-label={playLabel}
          title={playLabel}
          aria-keyshortcuts="Space"
          onClick={onTogglePlay}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <p className="timeline-year">
          <span>{year}</span>
          {windowYears !== null && (
            <span className="timeline-since">{messages.sincePeriod(`${year - windowYears}`)}</span>
          )}
        </p>
        <YearSlider chosenYear={chosenYear} windowYears={windowYears} yearControls={yearControls} />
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
