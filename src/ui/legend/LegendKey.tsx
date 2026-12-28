import { useMessages, type Messages } from '../../i18n';
import { formatTick, getMode, type IndicatorLens, type IndicatorView } from '../../indicators';
import { describeBand } from './describeLegend';

export interface LegendKeyProps {
  view: IndicatorView;
  pressed: readonly number[];
  onToggle: (index: number) => void;
}

interface KeyCaptions {
  low: string;
  high: string;
}

function getCaptions(messages: Messages, lens: IndicatorLens): KeyCaptions {
  if (getMode(lens) === 'level') return messages.indicators[lens.indicator.id];
  const { verdicts } = messages.places;
  const { goodDirection } = lens.indicator.change;
  if (goodDirection === null) return { low: verdicts.falling, high: verdicts.rising };
  return goodDirection === 'down'
    ? { low: verdicts.improving, high: verdicts.worsening }
    : { low: verdicts.worsening, high: verdicts.improving };
}

export function LegendKey({ view, pressed, onToggle }: LegendKeyProps) {
  const messages = useMessages();
  const { lens, bands, ticks } = view;
  const { low, high } = getCaptions(messages, lens);

  return (
    <div className="legend-key">
      <div className="legend-colors" role="group" aria-label={messages.highlightOnMap}>
        {bands.map((band, index) => (
          <button
            key={band.color}
            type="button"
            aria-label={describeBand(messages, lens, band)}
            aria-pressed={pressed.includes(index)}
            title={describeBand(messages, lens, band)}
            style={{ background: band.color }}
            onClick={() => onToggle(index)}
          />
        ))}
      </div>
      <div className="legend-ticks">
        {ticks.map(({ value, position }) => (
          <span key={value} style={{ left: `${position * 100}%` }}>
            {formatTick(messages, lens, value)}
          </span>
        ))}
      </div>
      <div className="legend-captions">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
