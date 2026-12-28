import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import type { Continent } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  getPeerListName,
  isPeerGroupId,
  listPeerGroups,
  listPlainLists,
  type CountryPeers,
  type ListedId,
  type PeerListId,
} from '../../indicators';
import { ChevronIcon } from '../icons';

export interface PeerListsProps {
  peers: CountryPeers;
  continent: Continent;
  chosen: PeerListId;
  onChoose: (id: PeerListId) => void;
}

const MENU_GAP = 4;

function placeMenu(menu: HTMLElement, button: HTMLElement): void {
  const area = menu.offsetParent;
  if (!area) return;
  const from = area.getBoundingClientRect();
  const { left, bottom } = button.getBoundingClientRect();
  const room = area.clientWidth - menu.offsetWidth;
  menu.style.left = `${Math.max(0, Math.min(left - from.left, room))}px`;
  menu.style.top = `${bottom - from.top + MENU_GAP}px`;
}

function showChosenChip(row: HTMLElement): void {
  const chip = row.querySelector<HTMLElement>('[aria-pressed="true"]');
  if (!chip) return;
  const chipBox = chip.getBoundingClientRect();
  const rowBox = row.getBoundingClientRect();
  if (chipBox.right > rowBox.right) row.scrollLeft += chipBox.right - rowBox.right;
  if (chipBox.left < rowBox.left) row.scrollLeft -= rowBox.left - chipBox.left;
}

export function PeerLists({ peers, continent, chosen, onChoose }: PeerListsProps) {
  const messages = useMessages();
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const groups = listPeerGroups(peers);
  const chosenGroup = isPeerGroupId(chosen) ? chosen : null;
  const shownGroup: ListedId | undefined = chosenGroup ?? groups[0];
  const hasMenu = groups.length > 1;
  const getName = (id: PeerListId) => getPeerListName(messages, id, continent);

  useLayoutEffect(() => {
    if (row.current) showChosenChip(row.current);
  }, [chosen]);

  useLayoutEffect(() => {
    if (isOpen && menu.current && button.current) placeMenu(menu.current, button.current);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const options = menu.current;
    const first = options?.querySelector<HTMLElement>('[aria-pressed="true"], button');
    first?.focus({ preventScroll: true });
    const close = () => setIsOpen(false);
    const closeOnOutsideClick = ({ target }: MouseEvent) => {
      if (!(target instanceof Node && area.current?.contains(target))) close();
    };
    const chips = row.current;
    window.addEventListener('click', closeOnOutsideClick, true);
    window.addEventListener('resize', close);
    chips?.addEventListener('scroll', close);
    return () => {
      window.removeEventListener('click', closeOnOutsideClick, true);
      window.removeEventListener('resize', close);
      chips?.removeEventListener('scroll', close);
    };
  }, [isOpen]);

  const chooseGroup = (id: ListedId) => {
    setIsOpen(false);
    button.current?.focus({ preventScroll: true });
    onChoose(id);
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (!isOpen || event.key !== 'Escape') return;
    event.stopPropagation();
    setIsOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) setIsOpen(false);
  };

  return (
    <div
      ref={area}
      className="peer-lists"
      onKeyDown={closeOnEscape}
      onBlur={closeWhenFocusLeaves}
    >
      <div ref={row} className="peer-chips" role="group" aria-label={messages.peers.chooseList}>
        {listPlainLists(peers).map((id) => (
          <button
            key={id}
            type="button"
            className="peer-chip"
            aria-pressed={id === chosen}
            onClick={() => onChoose(id)}
          >
            {getName(id)}
          </button>
        ))}
        {shownGroup && (
          <button
            ref={button}
            type="button"
            className="peer-chip"
            aria-pressed={chosenGroup !== null}
            aria-haspopup={hasMenu ? 'dialog' : undefined}
            aria-expanded={hasMenu ? isOpen : undefined}
            aria-controls={isOpen ? menuId : undefined}
            onClick={() => (hasMenu ? setIsOpen(!isOpen) : onChoose(shownGroup))}
          >
            {getName(shownGroup)}
            {hasMenu && <ChevronIcon />}
          </button>
        )}
      </div>
      {isOpen && (
        <div
          ref={menu}
          id={menuId}
          className="peer-groups"
          role="dialog"
          aria-label={messages.peers.chooseGroup}
        >
          {groups.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === chosenGroup}
              onClick={() => chooseGroup(id)}
            >
              {getName(id)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
