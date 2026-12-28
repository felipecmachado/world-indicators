import { useEffect, useEffectEvent } from 'react';
import {
  getEscapeStep,
  readShortcut,
  type EscapeStep,
  type KeyPress,
  type OpenParts,
  type Shortcut,
  type ShortcutScope,
} from './shortcuts';

export interface ShortcutsRequest {
  scope: ShortcutScope;
  open: OpenParts;
  onShortcut: (shortcut: Shortcut) => void;
  onEscape: (step: EscapeStep) => void;
}

const TYPED_IN = 'textarea, select, input:not([type="range"], [type="radio"], [type="checkbox"])';
const PRESSED_WITH_SPACE = 'button, a, summary, [type="radio"], [type="checkbox"], [role^="menuitem"]';

function readPress({ key, ctrlKey, metaKey, altKey, target }: KeyboardEvent): KeyPress {
  const element = target instanceof HTMLElement ? target : null;
  return {
    key,
    hasModifier: ctrlKey || metaKey || altKey,
    isTyping: element !== null && (element.isContentEditable || element.matches(TYPED_IN)),
    isOnControl: element !== null && element.matches(PRESSED_WITH_SPACE),
  };
}

export function useShortcuts({ scope, open, onShortcut, onEscape }: ShortcutsRequest): void {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.isComposing || event.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') {
      const step = getEscapeStep(open);
      if (step !== null) onEscape(step);
      return;
    }
    const shortcut = readShortcut(readPress(event), scope);
    if (shortcut === null) return;
    event.preventDefault();
    if (!event.repeat) onShortcut(shortcut);
  });

  useEffect(() => {
    const listen = (event: KeyboardEvent) => handleKey(event);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);
}
