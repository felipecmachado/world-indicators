import { useRef } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import { getSeriesTitle, type Indicator, type IndicatorId } from '../../indicators';
import { ChevronIcon, SearchIcon } from '../icons';
import { IndicatorSearch } from '../search/IndicatorSearch';
import './bar.css';

export interface BarSearchProps {
  indicator: Indicator;
  facts: FactsById;
  recentIds: readonly IndicatorId[];
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
}

export function BarSearch(props: BarSearchProps) {
  const { indicator, facts, recentIds, isOpen, onOpen, onClose, onHurry, onPick } = props;
  const messages = useMessages();
  const field = useRef<HTMLButtonElement>(null);

  const close = () => {
    onClose();
    field.current?.focus();
  };

  return (
    <div className="bar-part bar-what">
      <button
        ref={field}
        type="button"
        className="bar-search"
        title={messages.findIndicator}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-keyshortcuts="/"
        onClick={onOpen}
      >
        <SearchIcon size={15} />
        <span className="bar-search-name">{getSeriesTitle(messages, indicator)}</span>
        <ChevronIcon />
      </button>
      {isOpen && (
        <IndicatorSearch
          field={field}
          current={indicator}
          facts={facts}
          recentIds={recentIds}
          onHurry={onHurry}
          onPick={onPick}
          onClose={close}
        />
      )}
    </div>
  );
}
