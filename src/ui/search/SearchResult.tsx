import { useEffect, useRef } from 'react';
import { describeUnit, type Indicator } from '../../indicators';
import { KindIcon } from '../icons';

export interface SearchResultProps {
  id: string;
  indicator: Indicator;
  period: string | null;
  isActive: boolean;
  isCurrent: boolean;
  onPoint: () => void;
  onPick: () => void;
}

export function SearchResult(props: SearchResultProps) {
  const { id, indicator, period, isActive, isCurrent, onPoint, onPick } = props;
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
      <KindIcon kind={indicator.kind} />
      <span className="search-result-text">
        <span className="search-result-name">{indicator.name}</span>
        <span className="search-result-unit">
          {period === null ? indicator.unit : describeUnit(indicator, period)}
        </span>
      </span>
      <span className="search-result-category">{indicator.category}</span>
    </li>
  );
}
