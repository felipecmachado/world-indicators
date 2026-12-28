import { countHighlighted } from '../../app/bandSelection';
import type { BandSelection } from '../../app/useBandSelection';
import { useMessages, type Messages } from '../../i18n';
import {
  countStatuses,
  describeUnit,
  hasStatuses,
  isPowerId,
  isRegionId,
  needsBothPeriods,
  NO_DATA_FILL,
  NO_OUTPUT_FILL,
  type GroupId,
  type IndicatorView,
} from '../../indicators';
import { dimFill, toCssBackground, type CountryFill } from '../../theme/fill';
import { CloseIcon } from '../icons';
import { LegendDistribution } from './LegendDistribution';
import { LegendKey } from './LegendKey';
import { StatusKey } from './StatusKey';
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
  members: readonly string[];
  bands: BandSelection;
  isExpanded: boolean;
}

interface StatusLegendProps {
  view: IndicatorView;
  bands: BandSelection;
}

interface GroupMarksProps {
  view: IndicatorView;
  group: GroupId | null;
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

function StatusLegend({ view, bands }: StatusLegendProps) {
  const positions = [...view.measurements.values()].map(({ value }) => value);
  return (
    <StatusKey
      counts={countStatuses(view.lens.indicator, positions)}
      pressed={bands.indexes}
      onToggle={bands.toggle}
    />
  );
}

function describeOutside({ places, bar }: Messages, group: GroupId | null): string {
  if (group === null) return bar.notPicked;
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
      {group !== null && !hasStatuses(view.lens.indicator) && (
        <LegendMark fill={member} text={messages.places.insideLabels[group]} />
      )}
      <LegendMark fill={dimFill(member)} text={describeOutside(messages, group)} />
    </div>
  );
}

export function LegendBody({ view, group, members, bands, isExpanded }: LegendBodyProps) {
  const { indexes: pressed, toggle, clear } = bands;
  const messages = useMessages();
  const { lens, span, isLatest, estimateCount, noOutputCount, belowFloorCount } = view;
  const worldOutput = describeWorldOutput(messages, view);
  const euroArea = describeEuroArea(messages, view);
  const isScale = !hasStatuses(lens.indicator);
  const hasDistribution = isExpanded && isScale;
  const picked = pressed.length === 1 && members.length === 0 ? view.bands[pressed[0]] : null;
  const isHighlighting = pressed.length > 0;
  const showsCount = isHighlighting && (picked === null || !hasDistribution);

  const readout = (
    <div className="legend-readout" data-highlighting={isHighlighting}>
      <p aria-live="polite">
        {showsCount
          ? messages.countHighlighted(countHighlighted(view, pressed, members))
          : describeReadout(messages, view, picked)}
      </p>
      {isHighlighting && (
        <button type="button" title={messages.clearHighlight} onClick={clear}>
          <span className="legend-clear-text">{messages.clearHighlight}</span>
          <CloseIcon />
        </button>
      )}
    </div>
  );

  return (
    <>
      <p className="legend-unit">
        {describeUnit(messages, lens, span, needsBothPeriods(view), isLatest)}
      </p>
      {hasDistribution && (
        <LegendDistribution view={view} pressed={pressed} onToggle={toggle} />
      )}
      {isScale ? (
        <LegendKey view={view} pressed={pressed} onToggle={toggle} />
      ) : (
        <StatusLegend view={view} bands={bands} />
      )}
      {members.length > 0 && <GroupMarks view={view} group={group} />}
      {hasDistribution && readout}
      <div className="legend-foot" data-covered={isHighlighting && !hasDistribution}>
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
        {isHighlighting && !hasDistribution && readout}
      </div>
      {isExpanded && euroArea !== null && <p className="legend-source">{euroArea}</p>}
      {isExpanded && worldOutput !== null && <p className="legend-source">{worldOutput}</p>}
      {isExpanded && <p className="legend-source">{describeSource(messages, view)}</p>}
    </>
  );
}
