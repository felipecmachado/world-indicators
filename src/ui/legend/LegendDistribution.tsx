import { useMessages } from '../../i18n';
import {
  formatShownValue,
  type IndicatorLens,
  type IndicatorView,
  type WorldMarker,
} from '../../indicators';
import { describeBand } from './describeLegend';

export interface LegendDistributionProps {
  view: IndicatorView;
  pressed: readonly number[];
  onToggle: (index: number) => void;
}

interface WorldLineProps {
  lens: IndicatorLens;
  world: WorldMarker;
}

const TALLEST_BAR = 50;
const SHORTEST_BAR = 2;
const LABEL_FLIP_POSITION = 0.34;

function WorldLine({ lens, world }: WorldLineProps) {
  const messages = useMessages();
  return (
    <div
      className="legend-world"
      data-label-side={world.position < LABEL_FLIP_POSITION ? 'right' : 'left'}
      style={{ left: `${world.position * 100}%` }}
    >
      <span>
        {messages.world} {formatShownValue(messages, lens, world.value)}
      </span>
    </div>
  );
}

export function LegendDistribution({ view, pressed, onToggle }: LegendDistributionProps) {
  const messages = useMessages();
  const { lens, bands, world } = view;
  const largestCount = Math.max(...bands.map(({ countryCount }) => countryCount));
  const heightOf = (count: number) =>
    Math.max(SHORTEST_BAR, Math.round((count / largestCount) * TALLEST_BAR));

  return (
    <div className="legend-distribution" role="group" aria-label={messages.highlightOnMap}>
      {bands.map((band, index) => (
        <button
          key={band.color}
          type="button"
          className="legend-bar"
          aria-label={describeBand(messages, lens, band)}
          aria-pressed={pressed.includes(index)}
          onClick={() => onToggle(index)}
        >
          <span className="legend-bar-count">{band.countryCount}</span>
          <span
            className="legend-bar-fill"
            style={{ height: heightOf(band.countryCount), background: band.color }}
          />
        </button>
      ))}
      {world && <WorldLine lens={lens} world={world} />}
    </div>
  );
}
