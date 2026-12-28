import { useRef, type ReactNode } from 'react';
import { useMessages } from '../../i18n';
import { GlobeIcon, LinkIcon } from '../icons';
import { LanguageSelect } from '../language/LanguageSelect';
import { useFitLevel } from './useFitLevel';
import './top-bar.css';

export interface PageTitle {
  name: string;
  hint: string;
}

export interface TopBarProps {
  sentence: ReactNode;
  tools: ReactNode;
  pageTitle: PageTitle | null;
  isPending: boolean;
  isFullPage: boolean;
  onCopyLink: (() => void) | null;
}

export function TopBar(props: TopBarProps) {
  const { sentence, tools, pageTitle, isPending, isFullPage, onCopyLink } = props;
  const messages = useMessages();
  const bar = useRef<HTMLElement>(null);
  useFitLevel(bar);

  return (
    <header ref={bar} className="top-bar" data-is-full-page={isFullPage}>
      <h1 className="visually-hidden">{messages.brand}</h1>
      {pageTitle ? (
        <div className="page-title">
          <GlobeIcon />
          <span className="top-button-text">
            <span className="top-button-name">{pageTitle.name}</span>
            <span className="top-button-hint">{pageTitle.hint}</span>
          </span>
        </div>
      ) : (
        sentence
      )}
      <p className="visually-hidden" role="status">
        {isPending && messages.loadingData}
      </p>
      <div className="top-bar-end">
        {tools}
        {isFullPage && <LanguageSelect />}
        {onCopyLink && (
          <button
            type="button"
            className="bar-button copy-link"
            title={messages.copyLink}
            onClick={onCopyLink}
          >
            <LinkIcon />
            <span className="bar-button-text">{messages.copyLink}</span>
          </button>
        )}
      </div>
    </header>
  );
}
