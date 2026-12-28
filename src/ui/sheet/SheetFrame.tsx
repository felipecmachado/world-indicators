import { useEffect, useRef, type ReactNode } from 'react';
import { useMessages } from '../../i18n';
import { BackIcon, CloseIcon, LinkIcon } from '../icons';
import '../country/country.css';
import { SheetHandle } from './SheetHandle';
import type { SheetResize } from './useSheetWidth';

export interface SheetOrigin {
  name: string;
  onBack: () => void;
}

export interface SheetFrameProps {
  contentId: string;
  name: string;
  caption: string;
  origin: SheetOrigin | null;
  action?: ReactNode;
  resize: SheetResize;
  onCopyLink: (() => void) | null;
  onClose: () => void;
  children: ReactNode;
}

export function SheetFrame(props: SheetFrameProps) {
  const { contentId, name, caption, origin, action, resize, onCopyLink, onClose, children } = props;
  const messages = useMessages();
  const content = useRef<HTMLDivElement>(null);
  const shownId = useRef(contentId);

  useEffect(() => {
    if (shownId.current === contentId) return;
    shownId.current = contentId;
    if (document.activeElement === document.body) content.current?.focus({ preventScroll: true });
  }, [contentId]);

  return (
    <aside className="sheet" aria-label={name}>
      <SheetHandle {...resize} />
      <div ref={content} key={contentId} className="sheet-scroll" tabIndex={-1}>
        {origin && (
          <button type="button" className="sheet-back" onClick={origin.onBack}>
            <BackIcon />
            {messages.places.backTo(origin.name)}
          </button>
        )}
        <header className="sheet-header">
          <div className="sheet-heading">
            <p className="small-caps">{caption}</p>
            <h2>{name}</h2>
          </div>
          <div className="sheet-actions">
            {action}
            {onCopyLink && (
              <button
                type="button"
                className="sheet-action"
                aria-label={messages.copyLinkTo(name)}
                onClick={onCopyLink}
              >
                <LinkIcon />
              </button>
            )}
            <button
              type="button"
              className="sheet-action"
              aria-label={messages.closeSheet(name)}
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          </div>
        </header>
        {children}
      </div>
    </aside>
  );
}
