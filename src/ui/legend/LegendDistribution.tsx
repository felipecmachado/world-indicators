import { useMessages } from '../../i18n';
import { formatIndicatorValue, type Indicator, type IndicatorView, type WorldMarker } from '../../indicators';
import { describeBand } from './describeLegend';

export interface LegendDistributionProps {
  view: IndicatorView;
  pickedIndex: number | null;
  onPick: (index: number | null) => void;
}

interface WorldLineProps {
  indicator: Indicator;
  world: WorldMarker;
}

const TALLEST_BAR = 56;
const SHORTEST_BAR = 2;
const LABEL_FLIP_POSITION = 0.34;

function WorldLine({ indicator, world }: WorldLineProps) {
  const messages = useMessages();
  return (
    <div
      className="legend-world"
      data-label-side={world.position < LABEL_FLIP_POSITION ? 'right' : 'left'}
      style={{ left: `${world.position * 100}%` }}
    >
      <span>
        {messages.world} {formatIndicatorValue(messages, indicator, world.value)}
      </span>
    </div>
  );
}

export function LegendDistribution({ view, pickedIndex, onPick }: LegendDistributionProps) {
  const messages = useMessages();
  const { indicator, bands, world } = view;
  const largestCount = Math.max(...bands.map(({ countryCount }) => countryCount));
  const heightOf = (count: number) =>
    Math.max(SHORTEST_BAR, Math.round((count / largestCount) * TALLEST_BAR));

  return (
    <div className="legend-distribution">
      {bands.map((band, index) => (
        <button
          key={band.color}
          type="button"
          className="legend-bar"
          aria-label={describeBand(messages, indicator, band)}
          aria-pressed={index === pickedIndex}
          onClick={() => onPick(index === pickedIndex ? null : index)}
        >
          <span className="legend-bar-count">{band.countryCount}</span>
          <span
            className="legend-bar-fill"
            style={{ height: heightOf(band.countryCount), background: band.color }}
          />
        </button>
      ))}
      {world && <WorldLine indicator={indicator} world={world} />}
    </div>
  );
}
