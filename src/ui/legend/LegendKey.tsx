import type { IndicatorView } from '../../indicators';

export interface LegendKeyProps {
  view: IndicatorView;
}

export function LegendKey({ view }: LegendKeyProps) {
  const { bands, ticks, captions } = view;

  return (
    <div className="legend-key">
      <div className="legend-colors">
        {bands.map(({ color }) => (
          <span key={color} style={{ background: color }} />
        ))}
      </div>
      <div className="legend-ticks">
        {ticks.map(({ value, label, position }) => (
          <span key={value} style={{ left: `${position * 100}%` }}>
            {label}
          </span>
        ))}
      </div>
      <div className="legend-captions">
        <span>{captions.low}</span>
        <span>{captions.high}</span>
      </div>
    </div>
  );
}
