import { useState, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { BandSelection } from '../../app/useBandSelection';
import { useMessages } from '../../i18n';
import {
  hasStatuses,
  type GroupId,
  type IndicatorView,
  type PlaceReport,
  type SeriesFacts,
} from '../../indicators';
import { IndicatorInfo } from '../explanation/IndicatorInfo';
import { ChevronIcon } from '../icons';
import { LegendBody } from './LegendBody';
import { LegendButton } from './LegendButton';
import { LegendHeadline } from './LegendHeadline';
import './legend.css';

export interface LegendProps {
  view: IndicatorView;
  facts: SeriesFacts | null;
  group: GroupId | null;
  members: readonly string[];
  report: PlaceReport | null;
  countries: CountriesByCode;
  bands: BandSelection;
  isOpen: boolean;
  isFirstVisit: boolean;
  toggleRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
}

export function Legend(props: LegendProps) {
  const { view, facts, group, isOpen, isFirstVisit, toggleRef, onToggle } = props;
  const { members, report, countries, bands } = props;
  const messages = useMessages();
  const [isExpanded, setIsExpanded] = useState(false);
  const { indicator, windowYears } = view.lens;
  const isStatus = hasStatuses(indicator);
  const showDetails = isStatus ? messages.statuses.showSource : messages.showDetails;

  if (!isOpen) return <LegendButton ref={toggleRef} onOpen={onToggle} />;
  return (
    <section
      className="legend panel"
      aria-label={messages.legend}
      data-expanded={isExpanded}
      data-first-visit={isFirstVisit}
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
        <LegendHeadline
          view={view}
          group={group}
          members={members}
          pressed={bands.indexes}
          report={report}
          countries={countries}
        />
        {isFirstVisit && <p className="legend-hint">{messages.bar.pressCountry}</p>}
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
