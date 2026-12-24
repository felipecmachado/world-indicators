import { useState } from 'react';
import { describeUnit, NO_DATA_FILL, type IndicatorView } from '../../indicators';
import { toCssBackground, type CountryFill } from '../../theme/fill';
import { LegendDistribution } from './LegendDistribution';
import { LegendKey } from './LegendKey';
import { describeEstimates, describeNoData, describeReadout, describeSource } from './describeLegend';

export interface LegendBodyProps {
  view: IndicatorView;
  isExpanded: boolean;
}

interface LegendMarkProps {
  fill: CountryFill;
  text: string;
}

const ESTIMATE_SAMPLE_BAND = 1;

function LegendMark({ fill, text }: LegendMarkProps) {
  return (
    <p className="legend-mark">
      <span className="legend-swatch" style={{ background: toCssBackground(fill) }} />
      {text}
    </p>
  );
}

export function LegendBody({ view, isExpanded }: LegendBodyProps) {
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const { indicator, period, estimateCount } = view;
  const picked = pickedIndex === null ? null : view.bands[pickedIndex];

  return (
    <div className="legend-body">
      <h2 className="legend-title">{indicator.name}</h2>
      <p className="legend-unit">{describeUnit(indicator, period)}</p>
      {isExpanded && (
        <LegendDistribution view={view} pickedIndex={pickedIndex} onPick={setPickedIndex} />
      )}
      <LegendKey view={view} />
      {isExpanded && (
        <p className="legend-readout" aria-live="polite">
          {describeReadout(view, picked)}
        </p>
      )}
      <div className="legend-marks">
        {estimateCount > 0 && (
          <LegendMark
            fill={{ color: view.bands[ESTIMATE_SAMPLE_BAND].color, pattern: 'estimate' }}
            text={describeEstimates(view, isExpanded)}
          />
        )}
        <LegendMark fill={NO_DATA_FILL} text={describeNoData(view, isExpanded)} />
      </div>
      {isExpanded && <p className="legend-source">{describeSource(view)}</p>}
    </div>
  );
}
