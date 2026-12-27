import { useCallback, useEffect, useRef, useState } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import type { Indicator, IndicatorId } from '../../indicators';
import { ChevronIcon, SearchIcon } from '../icons';
import { IndicatorSearch } from './IndicatorSearch';

export interface IndicatorPickerProps {
  indicator: Indicator;
  hint: string;
  restingHint: string;
  hasShortcut: boolean;
  hasChevron?: boolean;
  facts: FactsById;
  recentIds: readonly IndicatorId[];
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
}

function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea'))
  );
}

export function IndicatorPicker(props: IndicatorPickerProps) {
  const { indicator, hint, restingHint, hasShortcut, facts, recentIds, onHurry, onPick } = props;
  const { hasChevron = false } = props;
  const messages = useMessages();
  const [isSearching, setIsSearching] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!hasShortcut) return;
    const openOnSlash = (event: KeyboardEvent) => {
      const isShortcut = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey;
      if (!isShortcut || isTextField(event.target)) return;
      event.preventDefault();
      setIsSearching(true);
    };
    window.addEventListener('keydown', openOnSlash);
    return () => window.removeEventListener('keydown', openOnSlash);
  }, [hasShortcut]);

  const closeSearch = useCallback(() => {
    setIsSearching(false);
    button.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="top-button indicator-button"
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        onClick={() => setIsSearching(true)}
      >
        <SearchIcon size={18} />
        <span className="top-button-text">
          <span className="top-button-name">{messages.indicators[indicator.id].name}</span>
          <span className="top-button-hint" data-resting={restingHint}>
            {hint}
          </span>
        </span>
        {hasChevron && <ChevronIcon />}
      </button>
      {isSearching && (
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
