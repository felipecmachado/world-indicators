import { useMemo, type CSSProperties } from 'react';
import type { ChosenYear } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
import type { ChangeWindow } from '../../indicators';
import { getShare, getSpanStart, listYearTicks } from './yearTicks';
import './timeline.css';

export interface YearSliderProps {
  chosenYear: ChosenYear;
  windowYears: ChangeWindow | null;
  onChooseYear: (year: number) => void;
}

type ShareName = '--share' | '--start';

type ShareStyle = CSSProperties & Partial<Record<ShareName, number>>;

function toShareStyle(share: number): ShareStyle {
  return { '--share': share };
}

export function YearSlider({ chosenYear, windowYears, onChooseYear }: YearSliderProps) {
  const messages = useMessages();
  const { years, year } = chosenYear;
  const { first, last } = years;
  const ticks = useMemo(() => listYearTicks({ first, last }), [first, last]);
  const since = windowYears === null ? null : messages.sincePeriod(`${year - windowYears}`);
  const spanStyle: ShareStyle = {
    '--share': getShare(years, year),
    '--start': getSpanStart(years, year, windowYears),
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
      <input
        type="range"
        aria-label={messages.yearShown}
        aria-valuetext={since === null ? `${year}` : `${year}, ${since}`}
        min={first}
        max={last}
        step={1}
        value={year}
        onChange={({ target }) => onChooseYear(target.valueAsNumber)}
      />
    </div>
  );
}
