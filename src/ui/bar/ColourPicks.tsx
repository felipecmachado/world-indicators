import { countHighlighted } from '../../app/bandSelection';
import type { BandSelection } from '../../app/useBandSelection';
import { useMessages } from '../../i18n';
import {
  capitalize,
  describeBandName,
  NO_DATA_FILL,
  type IndicatorView,
} from '../../indicators';
import { toCssBackground } from '../../theme/fill';
import '../legend/legend.css';

export interface ColourPicksProps {
  view: IndicatorView;
  members: readonly string[];
  bands: BandSelection;
}

export function ColourPicks({ view, members, bands }: ColourPicksProps) {
  const messages = useMessages();
  const { bar } = messages;
  const { indexes, toggle, clear } = bands;
  const withoutData =
    members.length === 0
      ? view.withoutData
      : members.filter((iso3) => !view.measurements.has(iso3)).length;
  return (
    <section className="where-part" data-part="colours" aria-label={bar.coloursTitle}>
      <div className="where-head">
        <h3 className="small-caps">{bar.coloursTitle}</h3>
        {indexes.length > 0 && (
          <button type="button" onClick={clear}>
            {bar.clearPicked}
          </button>
        )}
      </div>
      <div className="where-colours">
        {view.bands.map(({ color }, index) => (
          <button
            key={color}
            type="button"
            className="where-colour"
            aria-pressed={indexes.includes(index)}
            data-first-stop={index === Math.min(...indexes)}
            onClick={() => toggle(index)}
          >
            <span className="legend-swatch" style={{ background: color }} />
            <span>{capitalize(describeBandName(messages, view, index))}</span>
            <strong>{countHighlighted(view, [index], members)}</strong>
          </button>
        ))}
        <p className="where-colour">
          <span className="legend-swatch" style={{ background: toCssBackground(NO_DATA_FILL) }} />
          <span>{messages.noData}</span>
          <strong>{withoutData}</strong>
        </p>
      </div>
      <p className="chooser-note">{bar.coloursNote}</p>
    </section>
  );
}
