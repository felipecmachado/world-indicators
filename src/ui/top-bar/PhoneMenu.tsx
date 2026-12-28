import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useMessages } from '../../i18n';
import { LinkIcon, MenuIcon } from '../icons';
import { LanguageSelect } from '../language/LanguageSelect';

export interface PhoneMenuProps {
  onCopyLink: (() => void) | null;
}

export function PhoneMenu({ onCopyLink }: PhoneMenuProps) {
  const messages = useMessages();
  const { menu } = messages.bar;
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    panel.current?.querySelector('select')?.focus();
    const closeOnOutsideClick = ({ target }: MouseEvent) => {
      if (target instanceof Node && area.current?.contains(target)) return;
      setIsOpen(false);
    };
    window.addEventListener('click', closeOnOutsideClick, true);
    return () => window.removeEventListener('click', closeOnOutsideClick, true);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    button.current?.focus();
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (!isOpen || event.key !== 'Escape') return;
    event.stopPropagation();
    close();
  };

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) setIsOpen(false);
  };

  return (
    <div
      ref={area}
      className="phone-menu"
      onKeyDown={closeOnEscape}
      onBlur={closeWhenFocusLeaves}
    >
      <button
        ref={button}
        type="button"
        className="link-button"
        aria-label={menu}
        title={menu}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <MenuIcon />
      </button>
      {isOpen && (
        <div ref={panel} id={menuId} className="phone-menu-panel panel" role="group" aria-label={menu}>
          <LanguageSelect />
          {onCopyLink && (
            <button
              type="button"
              className="phone-menu-link"
              onClick={() => {
                close();
                onCopyLink();
              }}
            >
              <LinkIcon />
              {messages.copyLink}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
