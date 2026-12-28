import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import type { YearControls } from '../../app/usePlayback';
import type { ChosenYear } from '../../app/viewChoice';
import { getPosition } from '../../app/yearMotion';
import { useMessages } from '../../i18n';
import type { ChangeWindow } from '../../indicators';
import { getShare, getSpanStart, listYearTicks } from './yearTicks';
import './timeline.css';

export interface YearSliderProps {
  chosenYear: ChosenYear;
  windowYears: ChangeWindow | null;
  yearControls: YearControls;
}

type ShareName = '--share' | '--start';

type ShareStyle = CSSProperties & Partial<Record<ShareName, number>>;

function toShareStyle(share: number): ShareStyle {
  return { '--share': share };
}

export function YearSlider({ chosenYear, windowYears, yearControls }: YearSliderProps) {
  const messages = useMessages();
  const { motion, goTo, drag, drop } = yearControls;
  const leg = useSyncExternalStore(motion.subscribe, motion.getLeg);
  const [isHeld, setIsHeld] = useState(false);
  const { years, year } = chosenYear;
  const position = leg ? getPosition(leg) : year;
  const { first, last } = years;
  const ticks = useMemo(() => listYearTicks({ first, last }), [first, last]);
  const since = windowYears === null ? null : messages.sincePeriod(`${year - windowYears}`);
  const spanStyle: ShareStyle = {
    '--share': getShare(years, position),
    '--start': getSpanStart(years, position, windowYears),
  };

  useEffect(() => {
    if (!isHeld) return;
    const release = () => setIsHeld(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      drop();
    };
  }, [isHeld, drop]);

  const hold = ({ button }: PointerEvent) => {
    if (button !== 0) return;
    setIsHeld(true);
    drag(position);
  };

  return (
    <div className="timeline-slider" style={spanStyle}>
      <div className="timeline-ticks" aria-hidden="true">
        {ticks.map(({ year: tick, share, isLabelled, isMinor }) => (
          <span key={tick} data-minor={isMinor} style={toShareStyle(share)}>
            {isLabelled && <span>{tick}</span>}
          </span>
        ))}
      </div>
      <div className="timeline-track" />
      <input
        type="range"
        aria-label={messages.yearShown}
        aria-valuetext={since === null ? `${year}` : `${year}, ${since}`}
        min={first}
        max={last}
        step={isHeld ? 'any' : 1}
        value={isHeld ? position : year}
        onPointerDown={hold}
        onChange={({ target }) => (isHeld ? drag : goTo)(target.valueAsNumber)}
      />
      <div className="timeline-thumb" />
    </div>
  );
}
