import { useRef, type ReactNode } from 'react';
import { useMessages } from '../../i18n';
import { LanguageSelect } from '../language/LanguageSelect';
import { LinkButton } from '../share/LinkButton';
import { PhoneMenu } from './PhoneMenu';
import { useFitLevel } from './useFitLevel';
import './top-bar.css';

export interface TopBarProps {
  sentence: ReactNode;
  views: ReactNode;
  isPending: boolean;
  isOnMap: boolean;
  onCopyLink: (() => void) | null;
}

export function TopBar({ sentence, views, isPending, isOnMap, onCopyLink }: TopBarProps) {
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
      {views}
      {!isOnMap && (
        <div className="top-bar-end">
          <LanguageSelect />
          {onCopyLink && <LinkButton onCopyLink={onCopyLink} />}
        </div>
      )}
      <PhoneMenu onCopyLink={onCopyLink} />
    </header>
  );
}
