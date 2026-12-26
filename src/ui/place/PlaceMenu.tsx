import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { useMessages, type Messages } from '../../i18n';
import {
  BLOC_IDS,
  getPlaceName,
  POWER_IDS,
  REGION_IDS,
  WORLD_PLACE,
  type PlaceId,
  type Verdict,
} from '../../indicators';
import { ChevronIcon, FilterIcon } from '../icons';
import { VerdictMark } from './VerdictMark';
import './place.css';

export interface PlaceMark {
  verdict: Verdict | null;
  word: string;
}

export interface PlaceMenuProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  place: PlaceId;
  getMark?: (place: PlaceId) => PlaceMark;
  hint?: ReactNode;
  onOpen?: () => void;
  onChoose: (place: PlaceId) => void;
}

interface PlaceRowGroup {
  title: string;
  ids: readonly PlaceId[];
}

interface PlaceOptionProps {
  placeId: PlaceId;
  isChosen: boolean;
  mark: PlaceMark | null;
  onChoose: (place: PlaceId) => void;
}

function listRowGroups({ places }: Messages): PlaceRowGroup[] {
  return [
    { title: places.everyone, ids: [WORLD_PLACE] },
    { title: places.blocs, ids: BLOC_IDS },
    { title: places.powers, ids: POWER_IDS },
    { title: places.regions, ids: REGION_IDS },
  ];
}

function PlaceOption({ placeId, isChosen, mark, onChoose }: PlaceOptionProps) {
  const messages = useMessages();
  return (
    <button
      type="button"
      className="place-option"
      aria-pressed={isChosen}
      title={mark?.word}
      onClick={() => onChoose(placeId)}
    >
      {mark && <VerdictMark verdict={mark.verdict} />}
      {getPlaceName(messages, placeId)}
      {mark && <span className="visually-hidden">, {mark.word}</span>}
    </button>
  );
}

function keepInside(panel: HTMLElement): void {
  panel.style.left = '';
  const room = (panel.offsetParent?.clientWidth ?? 0) - panel.offsetWidth;
  if (panel.offsetLeft > room) panel.style.left = `${Math.max(room, 0)}px`;
}

function isControl(target: Element | null): boolean {
  return Boolean(target?.matches('button, input, select'));
}

export function PlaceMenu(props: PlaceMenuProps) {
  const { buttonRef, place, getMark, hint, onOpen, onChoose } = props;
  const messages = useMessages();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const opened = panel.current;
    if (!isOpen || !opened) return;
    const align = () => keepInside(opened);
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    panel.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    const closeOnOutsideClick = ({ target }: MouseEvent) => {
      if (target instanceof Node && area.current?.contains(target)) return;
      setIsOpen(false);
    };
    window.addEventListener('click', closeOnOutsideClick, true);
    return () => window.removeEventListener('click', closeOnOutsideClick, true);
  }, [isOpen]);

  const toggle = () => {
    if (!isOpen) onOpen?.();
    setIsOpen(!isOpen);
  };

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (chosen: PlaceId) => {
    close();
    onChoose(chosen);
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (!isOpen || event.key !== 'Escape') return;
    event.stopPropagation();
    close();
  };

  const closeWhenFocusLeaves = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (isControl(relatedTarget) && !currentTarget.contains(relatedTarget)) setIsOpen(false);
  };

  return (
    <div
      ref={area}
      className="country-filter"
      onKeyDown={closeOnEscape}
      onBlur={closeWhenFocusLeaves}
    >
      <button
        ref={buttonRef}
        type="button"
        className="top-button place-button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={toggle}
      >
        <FilterIcon />
        <span className="top-button-text">
          <span className="top-button-name">{getPlaceName(messages, place)}</span>
          <span className="top-button-hint">{messages.places.filterCountries}</span>
        </span>
        <ChevronIcon />
      </button>
      {isOpen && (
        <div
          ref={panel}
          id={panelId}
          className="place-chooser panel"
          role="dialog"
          aria-label={messages.places.choosePlace}
        >
          {listRowGroups(messages).map(({ title, ids }) => (
            <div key={title} className="place-row" role="group" aria-label={title}>
              <span className="small-caps">{title}</span>
              <div className="place-options">
                {ids.map((placeId) => (
                  <PlaceOption
                    key={placeId}
                    placeId={placeId}
                    isChosen={placeId === place}
                    mark={getMark?.(placeId) ?? null}
                    onChoose={choose}
                  />
                ))}
              </div>
            </div>
          ))}
          {hint}
        </div>
      )}
    </div>
  );
}
