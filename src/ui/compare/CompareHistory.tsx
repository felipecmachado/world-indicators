import { useMemo } from 'react';
import type { ComparedCountry } from '../../app/useScope';
import { getMapLabel } from '../../data/displayName';
import { useMessages } from '../../i18n';
import {
  formatAxisValue,
  formatLevel,
  getAxisUnit,
  getChangeSpan,
  getHistory,
  getSeriesTitle,
  hasStatuses,
  isQuarterly,
  WORLD_CODE,
  type IndicatorView,
  type PeriodValue,
  type Series,
} from '../../indicators';
import { CompareStatuses } from '../status/CompareStatuses';
import { collectLines, type ComparedHistory } from './compareScale';
import type { Emphasise, OpenLine } from './emphasis';
import { LinesFrame } from './LinesFrame';

export interface CompareHistoryProps {
  view: IndicatorView;
  series: Series;
  world: readonly PeriodValue[] | null;
  compared: readonly ComparedCountry[];
  emphasised: string | null;
  onEmphasise: Emphasise;
  onOpen: OpenLine;
}

const MAX_LABEL_SHARE = 0.4;

export function CompareHistory(props: CompareHistoryProps) {
  return hasStatuses(props.view.lens.indicator) ? (
    <CompareStatuses {...props} />
  ) : (
    <CompareNumbers {...props} />
  );
}

function CompareNumbers(props: CompareHistoryProps) {
  const { view, series, world, compared, emphasised, onEmphasise, onOpen } = props;
  const messages = useMessages();
  const { indicator, windowYears } = view.lens;
  const lines = useMemo(() => {
    const histories = compared.map(({ iso3, color, country }): ComparedHistory => ({
      iso3,
      color,
      name: getMapLabel(messages.language, country),
      history: getHistory(series, iso3),
      judged: null,
    }));
    const worldLine: ComparedHistory | null = world && {
      iso3: WORLD_CODE,
      color: null,
      name: messages.world,
      history: world,
      judged: null,
    };
    return collectLines(worldLine ? [...histories, worldLine] : histories, getChangeSpan(view));
  }, [messages, view, series, world, compared]);
  const title = getSeriesTitle(messages, indicator);
  if (!lines) {
    return (
      <div className="compare-history">
        <h3 className="small-caps">{title}</h3>
        <p className="compare-hint">{messages.noIndicatorData}</p>
      </div>
    );
  }

  const { periods, highest } = lines;
  const unit = getAxisUnit(messages, indicator.valueStyle, highest);
  const heading = [title, unit.name, `${periods[0]}–${periods[periods.length - 1]}`];

  return (
    <div className="compare-history">
      <h3 className="small-caps">{heading.filter((part) => part !== null).join(', ')}</h3>
      <LinesFrame
        className="compare-frame"
        title={title}
        compared={lines}
        chosenYear={isQuarterly(indicator) ? null : view.span.to}
        isYearMarked={!view.isLatest && windowYears === null}
        mainId={null}
        maxLabelShare={MAX_LABEL_SHARE}
        emphasised={emphasised}
        format={(value) => formatLevel(messages, indicator, value)}
        formatAxis={(value) => formatAxisValue(messages, value, indicator.valueStyle, unit)}
        onEmphasise={onEmphasise}
        onOpen={onOpen}
      />
      {isQuarterly(indicator) && <p className="compare-note">{messages.quarterlyNote}</p>}
    </div>
  );
}
