import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpansById } from '../../app/useAtlas';
import { useMessages } from '../../i18n';
import type { Indicator } from '../../indicators';
import { SearchIcon } from '../icons';
import { LanguageSwitch } from '../language/LanguageSwitch';
import { IndicatorSearch } from '../search/IndicatorSearch';
import './top-bar.css';

export interface TopBarProps {
  indicator: Indicator;
  spans: SpansById;
  onPick: (indicator: Indicator) => void;
}

function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  );
}

export function TopBar({ indicator, spans, onPick }: TopBarProps) {
  const messages = useMessages();
  const [isSearching, setIsSearching] = useState(false);
  const searchButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const openOnSlash = (event: KeyboardEvent) => {
      const isShortcut = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey;
      if (!isShortcut || isTextField(event.target)) return;
      event.preventDefault();
      setIsSearching(true);
    };
    window.addEventListener('keydown', openOnSlash);
    return () => window.removeEventListener('keydown', openOnSlash);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearching(false);
    searchButton.current?.focus();
  }, []);

  return (
    <header className="top-bar">
      <h1 className="cartouche panel">{messages.brand}</h1>
      <LanguageSwitch />
      <button
        ref={searchButton}
        type="button"
        className="indicator-button"
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        onClick={() => setIsSearching(true)}
      >
        <SearchIcon size={18} />
        <span className="indicator-button-text">
          <span className="indicator-button-name">{messages.indicators[indicator.id].name}</span>
          <span className="indicator-button-hint">{messages.changeIndicator}</span>
        </span>
      </button>
      {isSearching && (
        <IndicatorSearch
          current={indicator}
          spans={spans}
          onPick={onPick}
          onClose={closeSearch}
        />
      )}
    </header>
  );
}
