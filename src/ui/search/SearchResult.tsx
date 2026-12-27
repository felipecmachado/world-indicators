import { useEffect, useRef } from 'react';
import { useMessages, type Messages } from '../../i18n';
import { getPeriodLabel, isMainIndicator, listKinds, type Indicator, type SeriesFacts } from '../../indicators';
import { KindMarks } from '../explanation/KindMarks';
import { InfoIcon, StarIcon } from '../icons';

export interface SearchResultProps {
  indicator: Indicator;
  facts: SeriesFacts | null;
  hasTheme: boolean;
  isActive: boolean;
  isCurrent: boolean;
  onPoint: () => void;
  onLeave: () => void;
  onPick: () => void;
  onExplain: (button: HTMLElement) => void;
}

const WORD_JOINER = '\u2060';

export function getResultId({ id }: Indicator): string {
  return `indicator-${id}`;
}

function describeRow(
  { indicators, explanations, categories, kindDetails, mainIndicator, onTheMap }: Messages,
  indicator: Indicator,
  hasTheme: boolean,
  isCurrent: boolean,
): string {
  const parts = [
    indicators[indicator.id].name,
    isMainIndicator(indicator) && mainIndicator,
    explanations[indicator.id].line,
    ...listKinds(indicator).map((mark) => kindDetails[mark]),
    hasTheme && categories[indicator.category],
    isCurrent && onTheMap,
  ];
  return parts.filter((part) => part !== false).join('. ');
}

export function SearchResult(props: SearchResultProps) {
  const { indicator, facts, hasTheme, isActive, isCurrent } = props;
  const { onPoint, onLeave, onPick, onExplain } = props;
  const messages = useMessages();
  const { name } = messages.indicators[indicator.id];
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive) row.current?.scrollIntoView({ block: 'nearest' });
  }, [isActive]);

  return (
    <div
      ref={row}
      className="search-result"
      data-active={isActive}
      data-current={isCurrent}
      onPointerMove={onPoint}
      onPointerLeave={onLeave}
    >
      <div
        id={getResultId(indicator)}
        className="search-result-option"
        role="option"
        aria-label={describeRow(messages, indicator, hasTheme, isCurrent)}
        aria-selected={isActive}
        aria-current={isCurrent}
        onClick={onPick}
      >
        <span className="search-result-name">
          {name}
          {isMainIndicator(indicator) && (
            <span className="search-result-star" title={messages.mainIndicator}>
              {WORD_JOINER}
              <StarIcon />
            </span>
          )}
        </span>
        <span className="search-result-line">{messages.explanations[indicator.id].line}</span>
        {hasTheme && (
          <span className="search-result-category">{messages.categories[indicator.category]}</span>
        )}
        <span className="search-result-marks">
          <span className="search-result-year">
            {facts && getPeriodLabel(messages, facts.span.to)}
          </span>
          <KindMarks indicator={indicator} />
        </span>
      </div>
      <button
        type="button"
        className="search-result-info"
        aria-label={messages.aboutIndicator(name)}
        aria-haspopup="dialog"
        title={messages.aboutIndicator(name)}
        tabIndex={isActive ? 0 : -1}
        onClick={(event) => onExplain(event.currentTarget)}
      >
        <InfoIcon />
      </button>
    </div>
  );
}
