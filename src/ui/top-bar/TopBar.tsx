import { useRef, type ReactNode } from 'react';
import { useMessages } from '../../i18n';
import { LinkButton } from '../share/LinkButton';
import { PhoneMenu } from './PhoneMenu';
import { useFitLevel } from './useFitLevel';
import './top-bar.css';

export interface TopBarProps {
  sentence: ReactNode;
  views: ReactNode;
  isPending: boolean;
  onCopyLink: (() => void) | null;
}

export function TopBar({ sentence, views, isPending, onCopyLink }: TopBarProps) {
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
      {onCopyLink && (
        <div className="top-bar-end">
          <LinkButton onCopyLink={onCopyLink} />
        </div>
      )}
      {views}
      <PhoneMenu onCopyLink={onCopyLink} />
    </header>
  );
}
