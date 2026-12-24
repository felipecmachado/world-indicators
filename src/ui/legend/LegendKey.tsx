import { useMessages } from '../../i18n';
import { formatTick, type IndicatorView } from '../../indicators';

export interface LegendKeyProps {
  view: IndicatorView;
}

export function LegendKey({ view }: LegendKeyProps) {
  const messages = useMessages();
  const { indicator, bands, ticks } = view;
  const { low, high } = messages.indicators[indicator.id];

  return (
    <div className="legend-key">
      <div className="legend-colors">
        {bands.map(({ color }) => (
          <span key={color} style={{ background: color }} />
        ))}
      </div>
      <div className="legend-ticks">
        {ticks.map(({ value, position }) => (
          <span key={value} style={{ left: `${position * 100}%` }}>
            {formatTick(messages, indicator, value)}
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
