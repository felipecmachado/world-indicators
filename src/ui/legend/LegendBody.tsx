import { useState } from 'react';
import { useMessages } from '../../i18n';
import {
  describeUnit,
  isRegionId,
  NO_DATA_FILL,
  NO_OUTPUT_FILL,
  type GroupId,
  type IndicatorView,
} from '../../indicators';
import { dimFill, toCssBackground, type CountryFill } from '../../theme/fill';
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
  group: GroupId | null;
  isExpanded: boolean;
}

interface GroupMarksProps {
  view: IndicatorView;
  group: GroupId;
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

function GroupMarks({ view, group }: GroupMarksProps) {
  const { places } = useMessages();
  const { goodDirection } = view.lens.indicator.change;
  const { color } = view.bands[goodDirection === 'down' ? 1 : view.bands.length - 2];
  const member: CountryFill = { color, pattern: 'solid' };
  return (
    <div className="legend-marks legend-group">
      <LegendMark fill={member} text={places.insideLabels[group]} />
      <LegendMark
        fill={dimFill(member)}
        text={isRegionId(group) ? places.outsideRegion : places.outsideBloc}
      />
    </div>
  );
}

export function LegendBody({ view, group, isExpanded }: LegendBodyProps) {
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
      {group && <GroupMarks view={view} group={group} />}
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
