import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type MouseEvent } from 'react';
import type { SpansById } from '../../app/useAtlas';
import { useMessages } from '../../i18n';
import { searchIndicators, type Indicator } from '../../indicators';
import { SearchIcon } from '../icons';
import { SearchResult } from './SearchResult';
import './search.css';

export interface IndicatorSearchProps {
  current: Indicator;
  spans: SpansById;
  onPick: (indicator: Indicator) => void;
  onClose: () => void;
}

const LIST_ID = 'indicator-results';

function getResultId(indicator: Indicator): string {
  return `indicator-${indicator.id}`;
}

export function IndicatorSearch({ current, spans, onPick, onClose }: IndicatorSearchProps) {
  const messages = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const results = searchIndicators(messages, query);
  const active = results.at(activeIndex);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const close = () => dialog.current?.close();

  const pick = (indicator: Indicator) => {
    onPick(indicator);
    close();
  };

  const changeQuery = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setActiveIndex(0);
  };

  const moveActive = (step: number) => {
    if (results.length > 0) setActiveIndex((activeIndex + step + results.length) % results.length);
  };

  const handleKey = (event: KeyboardEvent) => {
    const actions: Partial<Record<string, () => void>> = {
      ArrowDown: () => moveActive(1),
      ArrowUp: () => moveActive(-1),
      Enter: () => active && pick(active),
      Escape: close,
    };
    const action = actions[event.key];
    if (!action || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  };

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialog.current) close();
  };

  return (
    <dialog
      ref={dialog}
      className="search panel"
      aria-label={messages.findIndicator}
      onClose={onClose}
      onClick={closeOnBackdrop}
      onKeyDown={handleKey}
    >
      <div className="search-content">
        <div className="search-field">
          <SearchIcon size={20} />
          <input
            type="search"
            role="combobox"
            aria-label={messages.findIndicator}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={LIST_ID}
            aria-activedescendant={active && getResultId(active)}
            placeholder={messages.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={changeQuery}
          />
        </div>
        <ul id={LIST_ID} className="search-results" role="listbox" aria-label={messages.searchResults}>
          {results.map((indicator, index) => (
            <SearchResult
              key={indicator.id}
              id={getResultId(indicator)}
              indicator={indicator}
              span={spans.get(indicator.id) ?? null}
              isActive={index === activeIndex}
              isCurrent={indicator.id === current.id}
              onPoint={() => setActiveIndex(index)}
              onPick={() => pick(indicator)}
            />
          ))}
        </ul>
        <p className="search-empty" role="status">
          {results.length === 0 && messages.searchEmpty}
        </p>
        <div className="search-hints">
          <span>{messages.searchEnterHint}</span>
          <span>{messages.searchEscapeHint}</span>
        </div>
      </div>
    </dialog>
  );
}
