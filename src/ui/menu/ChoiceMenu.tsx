import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { ChevronIcon } from '../icons';
import { getNextIndex } from '../listFocus';
import './menu.css';

export interface Choice<Id extends string> {
  id: Id;
  text: string;
  name?: string;
  lang?: string;
  shortcut?: string;
}

export interface ChoiceMenuProps<Id extends string> {
  label: string;
  choices: readonly Choice<Id>[];
  current: Id;
  onChoose: (id: Id) => void;
}

const ITEM = '[role="menuitemradio"]';
const OPENING_KEYS: readonly string[] = ['ArrowDown', 'ArrowUp'];

export function ChoiceMenu<Id extends string>(props: ChoiceMenuProps<Id>) {
  const { label, choices, current, onChoose } = props;
  const menuId = useId();
  const area = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [openedOn, setOpenedOn] = useState<Id | null>(null);
  const isOpen = openedOn === current;
  const shown = choices.find(({ id }) => id === current);

  useEffect(() => {
    if (!isOpen) return;
    menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const closeOnOutsideClick = ({ target }: MouseEvent) => {
      if (target instanceof Node && area.current?.contains(target)) return;
      setOpenedOn(null);
    };
    window.addEventListener('click', closeOnOutsideClick, true);
    return () => window.removeEventListener('click', closeOnOutsideClick, true);
  }, [isOpen]);

  const close = () => {
    setOpenedOn(null);
    button.current?.focus();
  };

  const choose = (id: Id) => {
    close();
    onChoose(id);
  };

  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    const { key } = event;
    if (!isOpen) {
      if (!OPENING_KEYS.includes(key)) return;
      event.preventDefault();
      setOpenedOn(current);
      return;
    }
    if (key === 'Escape') {
      event.stopPropagation();
      close();
      return;
    }
    const items = [...(menu.current?.querySelectorAll<HTMLElement>(ITEM) ?? [])];
    const next = getNextIndex(key, items.findIndex((item) => item === event.target), items.length);
    if (next === null) return;
    event.preventDefault();
    items[next].focus();
  };

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) setOpenedOn(null);
  };

  return (
    <div
      ref={area}
      className="choice-menu"
      onKeyDown={handleKey}
      onBlur={closeWhenFocusLeaves}
    >
      <button
        ref={button}
        type="button"
        className="choice-button"
        title={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setOpenedOn(isOpen ? null : current)}
      >
        <span>{shown?.text}</span>
        <ChevronIcon />
      </button>
      {isOpen && (
        <div ref={menu} id={menuId} className="choice-list panel" role="menu" aria-label={label}>
          {choices.map(({ id, text, name, lang, shortcut }) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={id === current}
              aria-label={name}
              aria-keyshortcuts={shortcut}
              lang={lang}
              title={name}
              tabIndex={-1}
              onClick={() => choose(id)}
            >
              <span>{text}</span>
              {shortcut && <kbd aria-hidden="true">{shortcut}</kbd>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
