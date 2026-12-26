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
import { ChevronIcon, CloseIcon, FilterIcon } from '../icons';
import { VerdictMark } from './VerdictMark';
import './place.css';

export interface PlaceMark {
  verdict: Verdict | null;
  word: string;
}

export interface AllGroupsChoice {
  isChosen: boolean;
  onChoose: () => void;
}

export interface PlaceMenuProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  place: PlaceId;
  allGroups?: AllGroupsChoice;
  getMark?: (place: PlaceId) => PlaceMark;
  hint?: ReactNode;
  onOpen?: () => void;
  onChoose: (place: PlaceId) => void;
  onClear?: () => void;
}

interface PlaceRowGroup {
  title: string;
  ids: readonly PlaceId[];
}

interface PlaceOptionProps {
  name: string;
  isChosen: boolean;
  mark: PlaceMark | null;
  onChoose: () => void;
}

function listRowGroups({ places }: Messages): PlaceRowGroup[] {
  return [
    { title: places.everyone, ids: [WORLD_PLACE] },
    { title: places.blocs, ids: BLOC_IDS },
    { title: places.powers, ids: POWER_IDS },
    { title: places.regions, ids: REGION_IDS },
  ];
}

function PlaceOption({ name, isChosen, mark, onChoose }: PlaceOptionProps) {
  return (
    <button
      type="button"
      className="place-option"
      aria-pressed={isChosen}
      title={mark?.word}
      onClick={onChoose}
    >
      {mark && <VerdictMark verdict={mark.verdict} />}
      {name}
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
  const { buttonRef, place, allGroups, getMark, hint, onOpen, onChoose, onClear } = props;
  const messages = useMessages();
  const isAllGroups = allGroups?.isChosen ?? false;
  const canClear = onClear !== undefined && place !== WORLD_PLACE && !isAllGroups;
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

  const chooseAllGroups = () => {
    close();
    allGroups?.onChoose();
  };

  const clear = () => {
    close();
    onClear?.();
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
      <div className="place-control">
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
            <span className="top-button-name">
              {isAllGroups ? messages.report.allGroups : getPlaceName(messages, place)}
            </span>
            <span className="top-button-hint">{messages.places.filterCountries}</span>
          </span>
          <ChevronIcon />
        </button>
        {canClear && (
          <button
            type="button"
            className="top-button place-clear"
            aria-label={messages.places.clearFilter}
            title={messages.places.clearFilter}
            onClick={clear}
          >
            <CloseIcon />
          </button>
        )}
      </div>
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
                    name={getPlaceName(messages, placeId)}
                    isChosen={!isAllGroups && placeId === place}
                    mark={getMark?.(placeId) ?? null}
                    onChoose={() => choose(placeId)}
                  />
                ))}
                {allGroups && ids.includes(WORLD_PLACE) && (
                  <PlaceOption
                    name={messages.report.allGroups}
                    isChosen={isAllGroups}
                    mark={null}
                    onChoose={chooseAllGroups}
                  />
                )}
              </div>
            </div>
          ))}
          {hint}
        </div>
      )}
    </div>
  );
}
