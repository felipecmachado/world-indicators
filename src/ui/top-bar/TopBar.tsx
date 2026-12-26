import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import type { Indicator, IndicatorId } from '../../indicators';
import { IndicatorInfo } from '../explanation/IndicatorInfo';
import { GlobeIcon, LinkIcon, SearchIcon } from '../icons';
import { LanguageSelect } from '../language/LanguageSelect';
import { IndicatorSearch } from '../search/IndicatorSearch';
import { useFitLevel } from './useFitLevel';
import './top-bar.css';

export interface PageTitle {
  name: string;
  hint: string;
}

export interface TopBarProps {
  indicator: Indicator;
  isPending: boolean;
  facts: FactsById;
  recentIds: readonly IndicatorId[];
  tools: ReactNode;
  place: ReactNode;
  pageTitle: PageTitle | null;
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
  onCopyLink: (() => void) | null;
}

function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea'))
  );
}

export function TopBar(props: TopBarProps) {
  const { indicator, isPending, facts, recentIds, tools, place, pageTitle } = props;
  const { onHurry, onPick, onCopyLink } = props;
  const messages = useMessages();
  const [isSearching, setIsSearching] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const hasPageTitle = pageTitle !== null;
  useFitLevel(bar, hasPageTitle);

  useEffect(() => {
    if (hasPageTitle) return;
    const openOnSlash = (event: KeyboardEvent) => {
      const isShortcut = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey;
      if (!isShortcut || isTextField(event.target)) return;
      event.preventDefault();
      setIsSearching(true);
    };
    window.addEventListener('keydown', openOnSlash);
    return () => window.removeEventListener('keydown', openOnSlash);
  }, [hasPageTitle]);

  const closeSearch = useCallback(() => {
    setIsSearching(false);
    searchButton.current?.focus();
  }, []);

  const mapControls = (
    <>
      <div className="indicator-control">
        <button
          ref={searchButton}
          type="button"
          className="top-button indicator-button"
          aria-haspopup="dialog"
          aria-keyshortcuts="/"
          onClick={() => setIsSearching(true)}
        >
          <SearchIcon size={18} />
          <span className="top-button-text">
            <span className="top-button-name">{messages.indicators[indicator.id].name}</span>
            <span className="top-button-hint" data-resting={messages.changeIndicator}>
              {isPending ? messages.loading : messages.changeIndicator}
            </span>
          </span>
        </button>
        <IndicatorInfo
          indicator={indicator}
          facts={facts.get(indicator.id) ?? null}
          className="top-button indicator-info"
          side="below"
        />
      </div>
      {place}
    </>
  );

  return (
    <header ref={bar} className="top-bar">
      <h1 className="visually-hidden">{messages.brand}</h1>
      {tools}
      {pageTitle ? (
        <>
          <div className="top-button page-title">
            <GlobeIcon />
            <span className="top-button-text">
              <span className="top-button-name">{pageTitle.name}</span>
              <span className="top-button-hint">{pageTitle.hint}</span>
            </span>
          </div>
          <div className="map-controls-room">{mapControls}</div>
        </>
      ) : (
        mapControls
      )}
      <p className="visually-hidden" role="status">
        {isPending && messages.loadingData}
      </p>
      <div className="top-bar-end">
        <LanguageSelect />
        {onCopyLink && (
          <button
            type="button"
            className="top-button copy-link"
            title={messages.copyLink}
            onClick={onCopyLink}
          >
            <LinkIcon />
            <span className="top-button-text">
              <span className="top-button-name">{messages.copyLink}</span>
              <span className="top-button-hint">{messages.toThisView}</span>
            </span>
          </button>
        )}
      </div>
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
    </header>
  );
}
