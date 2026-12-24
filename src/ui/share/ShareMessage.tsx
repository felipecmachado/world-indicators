import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useMessages } from '../../i18n';
import { CloseIcon, LinkIcon } from '../icons';
import type { ShareNotice } from './useCopyLink';
import './share.css';

export interface ShareMessageProps {
  notice: ShareNotice | null;
  warning: string | null;
  onDismiss: () => void;
}

interface LinkFieldProps {
  address: string;
  onDismiss: () => void;
}

function LinkField({ address, onDismiss }: LinkFieldProps) {
  const messages = useMessages();
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    field.current?.focus();
    field.current?.select();
  }, [address]);

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    onDismiss();
  };

  return (
    <div className="share-field panel" role="group" onKeyDown={closeOnEscape}>
      <label>
        <span>{messages.copyByHand}</span>
        <input ref={field} type="text" readOnly value={address} />
      </label>
      <button type="button" aria-label={messages.closeLink} onClick={onDismiss}>
        <CloseIcon />
      </button>
    </div>
  );
}

export function ShareMessage({ notice, warning, onDismiss }: ShareMessageProps) {
  const messages = useMessages();
  return (
    <div className="share-message">
      <div role="status">
        {warning !== null && <p className="share-toast">{warning}</p>}
        {warning === null && notice?.outcome === 'copied' && (
          <p className="share-toast">
            <LinkIcon />
            {messages.linkCopied(notice.names)}
          </p>
        )}
      </div>
      {notice?.outcome === 'refused' && (
        <LinkField address={notice.address} onDismiss={onDismiss} />
      )}
    </div>
  );
}
