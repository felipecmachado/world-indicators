import { useRef, type ReactNode } from 'react';
import type { FactsById } from '../../app/atlasData';
import { useMessages } from '../../i18n';
import type { Indicator, IndicatorId } from '../../indicators';
import { GlobeIcon, LinkIcon } from '../icons';
import { LanguageSelect } from '../language/LanguageSelect';
import { IndicatorPicker } from '../search/IndicatorPicker';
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
  isFullPage: boolean;
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
  onCopyLink: (() => void) | null;
}

export function TopBar(props: TopBarProps) {
  const { indicator, isPending, facts, recentIds, tools, place, pageTitle, isFullPage } = props;
  const { onHurry, onPick, onCopyLink } = props;
  const messages = useMessages();
  const bar = useRef<HTMLElement>(null);
  const hasPageTitle = pageTitle !== null;
  useFitLevel(bar, hasPageTitle, isFullPage);

  const mapControls = (
    <>
      <IndicatorPicker
        indicator={indicator}
        hint={isPending ? messages.loading : messages.changeIndicator}
        restingHint={messages.changeIndicator}
        hasShortcut={!hasPageTitle}
        facts={facts}
        recentIds={recentIds}
        onHurry={onHurry}
        onPick={onPick}
      />
      {place}
    </>
  );

  return (
    <header ref={bar} className="top-bar" data-is-full-page={isFullPage}>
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
    </header>
  );
}
