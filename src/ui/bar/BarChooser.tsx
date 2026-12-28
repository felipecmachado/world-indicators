import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { useMessages } from '../../i18n';
import type { WhenLabel } from '../../indicators';
import { CloseIcon } from '../icons';
import { BarChip } from './BarChip';

export interface BarChooserProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  name: string;
  label: WhenLabel;
  shortcut: string;
  isOpen: boolean;
  isDisabled: boolean;
  onOpen: () => void;
  onClose: () => void;
  children: ReactNode;
}

const ASKED_STOP = '[data-first-stop="true"]';
const FIRST_STOP = '[aria-current="true"], input:checked';

function keepInside(panel: HTMLElement, button: HTMLElement): void {
  const room = (panel.offsetParent?.clientWidth ?? 0) - panel.offsetWidth;
  panel.style.setProperty('--chooser-left', `${Math.max(0, Math.min(button.offsetLeft, room))}px`);
}

function isControl(target: Element | null): boolean {
  return Boolean(target?.matches('button, input, select'));
}

export function BarChooser(props: BarChooserProps) {
  const { buttonRef, name, label, shortcut, isOpen, isDisabled, onOpen, onClose, children } = props;
  const messages = useMessages();
  const panelId = useId();
  const area = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const opened = panel.current;
    const button = buttonRef.current;
    if (!isOpen || !opened || !button) return;
    const align = () => keepInside(opened, button);
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, [isOpen, buttonRef]);

  useEffect(() => {
    if (!isOpen) return;
    const opened = panel.current;
    const button = buttonRef.current;
    const first =
      opened?.querySelector<HTMLElement>(ASKED_STOP) ??
      opened?.querySelector<HTMLElement>(FIRST_STOP) ??
      opened;
    first?.focus();
    return () => {
      const { activeElement } = document;
      if (activeElement === document.body || opened?.contains(activeElement)) button?.focus();
    };
  }, [isOpen, buttonRef]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = ({ target }: MouseEvent) => {
      if (target instanceof Node && area.current?.contains(target)) return;
      onClose();
    };
    window.addEventListener('click', closeOnOutsideClick, true);
    return () => window.removeEventListener('click', closeOnOutsideClick, true);
  }, [isOpen, onClose]);

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (isOpen && isControl(relatedTarget) && !currentTarget.contains(relatedTarget)) onClose();
  };

  return (
    <div ref={area} className="bar-part" onBlur={closeWhenFocusLeaves}>
      <BarChip
        buttonRef={buttonRef}
        name={name}
        label={label}
        shortcut={shortcut}
        isOpen={isOpen}
        isDisabled={isDisabled}
        panelId={panelId}
        onPress={isOpen ? onClose : onOpen}
      />
      {isOpen && (
        <div
          ref={panel}
          id={panelId}
          className="bar-chooser panel"
          role="dialog"
          aria-label={name}
          tabIndex={-1}
        >
          <div className="chooser-head">
            <h2>{name}</h2>
            <button type="button" aria-label={messages.bar.close} onClick={onClose}>
              <CloseIcon />
            </button>
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
