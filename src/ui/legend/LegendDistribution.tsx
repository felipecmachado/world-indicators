import type { IndicatorView, WorldMarker } from '../../indicators';
import { describeBand } from './describeLegend';

export interface LegendDistributionProps {
  view: IndicatorView;
  pickedIndex: number | null;
  onPick: (index: number | null) => void;
}

interface WorldLineProps {
  world: WorldMarker;
}

const TALLEST_BAR = 56;
const SHORTEST_BAR = 2;
const LABEL_FLIP_POSITION = 0.34;

function WorldLine({ world }: WorldLineProps) {
  return (
    <div
      className="legend-world"
      data-label-side={world.position < LABEL_FLIP_POSITION ? 'right' : 'left'}
      style={{ left: `${world.position * 100}%` }}
    >
      <span>World {world.text}</span>
    </div>
  );
}

export function LegendDistribution({ view, pickedIndex, onPick }: LegendDistributionProps) {
  const { bands, world } = view;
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
          aria-label={describeBand(band)}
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
      {world && <WorldLine world={world} />}
    </div>
  );
}
