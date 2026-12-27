import { useState } from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  countStatuses,
  describeUnit,
  hasStatuses,
  isPowerId,
  isRegionId,
  NO_DATA_FILL,
  NO_OUTPUT_FILL,
  type GroupId,
  type IndicatorView,
} from '../../indicators';
import { dimFill, toCssBackground, type CountryFill } from '../../theme/fill';
import { StatusCounts } from '../status/StatusCounts';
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

interface StatusLegendProps {
  view: IndicatorView;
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

function StatusLegend({ view }: StatusLegendProps) {
  const positions = [...view.measurements.values()].map(({ value }) => value);
  return (
    <div className="legend-key">
      <StatusCounts counts={countStatuses(view.lens.indicator, positions)} />
    </div>
  );
}

function describeOutside({ places }: Messages, group: GroupId): string {
  if (isPowerId(group)) return places.outsidePowers[group];
  return isRegionId(group) ? places.outsideRegion : places.outsideBloc;
}

function GroupMarks({ view, group }: GroupMarksProps) {
  const messages = useMessages();
  const { goodDirection } = view.lens.indicator.change;
  const { color } = view.bands[goodDirection === 'down' ? 1 : view.bands.length - 2];
  const member: CountryFill = { color, pattern: 'solid' };
  return (
    <div className="legend-marks legend-group">
      {!hasStatuses(view.lens.indicator) && (
        <LegendMark fill={member} text={messages.places.insideLabels[group]} />
      )}
      <LegendMark fill={dimFill(member)} text={describeOutside(messages, group)} />
    </div>
  );
}

export function LegendBody({ view, group, isExpanded }: LegendBodyProps) {
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const messages = useMessages();
  const { lens, span, estimateCount, noOutputCount, belowFloorCount } = view;
  const worldOutput = describeWorldOutput(messages, view);
  const euroArea = describeEuroArea(messages, view);
  const isScale = !hasStatuses(lens.indicator);
  const picked = pickedIndex === null ? null : view.bands[pickedIndex];

  return (
    <>
      <p className="legend-unit">{describeUnit(messages, lens, span)}</p>
      {isExpanded && isScale && (
        <LegendDistribution view={view} pickedIndex={pickedIndex} onPick={setPickedIndex} />
      )}
      {isScale ? <LegendKey view={view} /> : <StatusLegend view={view} />}
      {group && <GroupMarks view={view} group={group} />}
      {isExpanded && isScale && (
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
