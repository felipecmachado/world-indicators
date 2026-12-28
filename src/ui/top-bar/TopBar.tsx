import { useRef, type ReactNode } from 'react';
import type { ViewName } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
import { LanguageMenu } from '../language/LanguageMenu';
import { ViewMenu } from '../views/ViewMenu';
import { ViewTabs } from '../views/ViewTabs';
import { PhoneMenu } from './PhoneMenu';
import { useFitLevel } from './useFitLevel';
import './top-bar.css';

export interface TopBarProps {
  sentence: ReactNode;
  view: ViewName;
  isPending: boolean;
  onOpenView: (view: ViewName) => void;
  onCopyLink: (() => void) | null;
}

export function TopBar(props: TopBarProps) {
  const { sentence, view, isPending, onOpenView, onCopyLink } = props;
  const messages = useMessages();
  const bar = useRef<HTMLElement>(null);
  useFitLevel(bar);

  return (
    <header ref={bar} className="top-bar">
      <h1 className="visually-hidden">{messages.brand}</h1>
      {sentence}
      <p className="visually-hidden" role="status">
        {isPending && messages.loadingData}
      </p>
      <div className="top-bar-end">
        <ViewMenu view={view} onOpen={onOpenView} />
        <LanguageMenu />
      </div>
      <ViewTabs view={view} onOpen={onOpenView} />
      <PhoneMenu onCopyLink={onCopyLink} />
    </header>
  );
}
