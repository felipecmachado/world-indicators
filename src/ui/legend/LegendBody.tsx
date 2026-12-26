import { useState } from 'react';
import { useMessages } from '../../i18n';
import {
  describeUnit,
  NO_DATA_FILL,
  NO_OUTPUT_FILL,
  type IndicatorView,
} from '../../indicators';
import { toCssBackground, type CountryFill } from '../../theme/fill';
import { LegendDistribution } from './LegendDistribution';
import { LegendKey } from './LegendKey';
import {
  describeBelowFloor,
  describeEstimates,
  describeEuroArea,
  describeNoData,
  describeNoOutput,
  describeReadout,
  describeSource,
  describeWorldOutput,
} from './describeLegend';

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
  const messages = useMessages();
  const { lens, span, estimateCount, noOutputCount, belowFloorCount } = view;
  const worldOutput = describeWorldOutput(messages, view);
  const euroArea = describeEuroArea(messages, view);
  const picked = pickedIndex === null ? null : view.bands[pickedIndex];

  return (
    <>
      <p className="legend-unit">{describeUnit(messages, lens, span)}</p>
      {isExpanded && (
        <LegendDistribution view={view} pickedIndex={pickedIndex} onPick={setPickedIndex} />
      )}
      <LegendKey view={view} />
      {isExpanded && (
        <p className="legend-readout" aria-live="polite">
          {describeReadout(messages, view, picked)}
        </p>
      )}
      <div className="legend-marks">
        {estimateCount > 0 && (
          <LegendMark
            fill={{ color: view.bands[ESTIMATE_SAMPLE_BAND].color, pattern: 'estimate' }}
            text={describeEstimates(messages, view, isExpanded)}
          />
        )}
        {noOutputCount > 0 && (
          <LegendMark
            fill={NO_OUTPUT_FILL}
            text={describeNoOutput(messages, view, isExpanded)}
          />
        )}
        {belowFloorCount > 0 && (
          <LegendMark
            fill={NO_OUTPUT_FILL}
            text={describeBelowFloor(messages, view, isExpanded)}
          />
        )}
        <LegendMark fill={NO_DATA_FILL} text={describeNoData(messages, view, isExpanded)} />
      </div>
      {isExpanded && euroArea !== null && <p className="legend-source">{euroArea}</p>}
      {isExpanded && worldOutput !== null && <p className="legend-source">{worldOutput}</p>}
      {isExpanded && <p className="legend-source">{describeSource(messages, view)}</p>}
    </>
  );
}
