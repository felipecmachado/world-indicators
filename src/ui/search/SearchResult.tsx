import { useEffect, useRef } from 'react';
import { useMessages } from '../../i18n';
import {
  createLevelLens,
  describeUnit,
  isGrowth,
  type Indicator,
  type PeriodSpan,
} from '../../indicators';
import { KindIcon } from '../icons';
import { PendingPeriod } from '../pending/PendingFigure';

export interface SearchResultProps {
  id: string;
  indicator: Indicator;
  span: PeriodSpan | null;
  isActive: boolean;
  isCurrent: boolean;
  onPoint: () => void;
  onPick: () => void;
}

export function SearchResult(props: SearchResultProps) {
  const { id, indicator, span, isActive, isCurrent, onPoint, onPick } = props;
  const messages = useMessages();
  const { name } = messages.indicators[indicator.id];
  const row = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (isActive) row.current?.scrollIntoView({ block: 'nearest' });
  }, [isActive]);

  return (
    <li
      ref={row}
      id={id}
      className="search-result"
      role="option"
      aria-selected={isActive}
      aria-current={isCurrent}
      onPointerMove={isActive ? undefined : onPoint}
      onClick={onPick}
    >
      <KindIcon isGrowth={isGrowth(indicator)} />
      <span className="search-result-text">
        <span className="search-result-name">{name}</span>
        <span className="search-result-unit">
          {describeUnit(messages, createLevelLens(indicator), span)}
          {span === null && <PendingPeriod />}
        </span>
      </span>
      <span className="search-result-category">{messages.categories[indicator.category]}</span>
    </li>
  );
}
