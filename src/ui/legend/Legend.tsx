import { useState } from 'react';
import { useMessages } from '../../i18n';
import type { IndicatorView } from '../../indicators';
import { ChevronIcon } from '../icons';
import { LegendBody } from './LegendBody';
import './legend.css';

export interface LegendProps {
  view: IndicatorView;
}

export function Legend({ view }: LegendProps) {
  const messages = useMessages();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="legend panel" aria-label={messages.legend}>
      <LegendBody
        key={`${view.indicator.id}-${isExpanded}`}
        view={view}
        isExpanded={isExpanded}
      />
      <button
        type="button"
        className="legend-toggle"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? messages.hideDetails : messages.showDetails}
        <ChevronIcon />
      </button>
    </section>
  );
}
