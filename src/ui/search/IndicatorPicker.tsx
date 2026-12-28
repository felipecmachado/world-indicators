import { useRef } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import type { Indicator, IndicatorId } from '../../indicators';
import { ChevronIcon, SearchIcon } from '../icons';
import { IndicatorSearch } from './IndicatorSearch';

export interface IndicatorPickerProps {
  indicator: Indicator;
  hint: string;
  restingHint: string;
  isOpen: boolean;
  facts: FactsById;
  recentIds: readonly IndicatorId[];
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
  onOpen: () => void;
  onClose: () => void;
}

export function IndicatorPicker(props: IndicatorPickerProps) {
  const { indicator, hint, restingHint, isOpen, facts, recentIds } = props;
  const { onHurry, onPick, onOpen, onClose } = props;
  const messages = useMessages();
  const button = useRef<HTMLButtonElement>(null);

  const closeSearch = () => {
    onClose();
    button.current?.focus();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className="top-button indicator-button"
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        onClick={onOpen}
      >
        <SearchIcon size={18} />
        <span className="top-button-text">
          <span className="top-button-name">{messages.indicators[indicator.id].name}</span>
          <span className="top-button-hint" data-resting={restingHint}>
            {hint}
          </span>
        </span>
        <ChevronIcon />
      </button>
      {isOpen && (
        <IndicatorSearch
          current={indicator}
          facts={facts}
          recentIds={recentIds}
          onHurry={onHurry}
          onPick={onPick}
          onClose={closeSearch}
        />
      )}
    </>
  );
}
