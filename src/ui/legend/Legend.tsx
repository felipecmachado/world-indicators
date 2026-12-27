import { useState, type KeyboardEvent, type Ref } from 'react';
import type { ChangeView } from '../../app/useAtlas';
import type { BandSelection } from '../../app/useBandSelection';
import { useMessages } from '../../i18n';
import {
  getMode,
  hasModeSwitch,
  hasStatuses,
  isQuarterly,
  type ChangeWindow,
  type GroupId,
  type IndicatorView,
  type SeriesFacts,
} from '../../indicators';
import { IndicatorInfo } from '../explanation/IndicatorInfo';
import { ChevronIcon } from '../icons';
import { LegendBody } from './LegendBody';
import { LegendButton } from './LegendButton';
import { ModeSwitch } from './ModeSwitch';
import { WindowPicker } from './WindowPicker';
import './legend.css';

export interface LegendProps {
  view: IndicatorView;
  facts: SeriesFacts | null;
  windows: readonly ChangeWindow[];
  group: GroupId | null;
  members: readonly string[];
  bands: BandSelection;
  isOpen: boolean;
  toggleRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  onChangeView: ChangeView;
}

export function Legend(props: LegendProps) {
  const { view, facts, windows, group, isOpen, toggleRef, onToggle, onChangeView } = props;
  const { members, bands } = props;
  const messages = useMessages();
  const [isExpanded, setIsExpanded] = useState(false);
  const { indicator, windowYears } = view.lens;
  const isStatus = hasStatuses(indicator);
  const showDetails = isStatus ? messages.statuses.showSource : messages.showDetails;

  const clearOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || bands.indexes.length === 0) return;
    event.stopPropagation();
    bands.clear();
  };

  if (!isOpen) return <LegendButton ref={toggleRef} onOpen={onToggle} />;
  return (
    <section
      className="legend panel"
      aria-label={messages.legend}
      data-expanded={isExpanded}
      onKeyDown={clearOnEscape}
    >
      <div className="legend-body">
        <div className="legend-header">
          <h2 className="legend-title">{messages.indicators[indicator.id].name}</h2>
          <IndicatorInfo
            indicator={indicator}
            facts={facts}
            className="legend-collapse legend-info"
          />
          <button
            ref={toggleRef}
            type="button"
            className="legend-collapse"
            aria-label={messages.collapseLegend}
            title={messages.collapseLegend}
            onClick={onToggle}
          >
            <ChevronIcon />
          </button>
        </div>
        {hasModeSwitch(indicator) && (
          <ModeSwitch mode={getMode(view.lens)} onChange={(mode) => onChangeView({ mode })} />
        )}
        {windowYears !== null && !isQuarterly(indicator) && (
          <WindowPicker
            current={windowYears}
            supported={windows}
            onChange={(chosen) => onChangeView({ windowYears: chosen })}
          />
        )}
        <LegendBody
          key={`${indicator.id}-${windowYears}-${isExpanded}`}
          view={view}
          group={group}
          members={members}
          bands={bands}
          isExpanded={isExpanded}
        />
      </div>
      <button
        type="button"
        className="legend-toggle"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? messages.hideDetails : showDetails}
        <ChevronIcon />
      </button>
    </section>
  );
}
