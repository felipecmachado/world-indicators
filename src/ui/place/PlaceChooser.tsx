import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import type { PlacesState } from '../../app/usePlaces';
import { useMessages, type Messages } from '../../i18n';
import {
  BLOC_IDS,
  describePlaceSpan,
  getPlaceName,
  POWER_IDS,
  REGION_IDS,
  WORLD_PLACE,
  type PlaceId,
} from '../../indicators';
import { ChevronIcon, FilterIcon } from '../icons';
import { VerdictMark } from './VerdictMark';
import './place.css';

export interface PlaceChooserProps {
  places: PlacesState;
  onHurry: () => void;
  onChoose: (place: PlaceId) => void;
}

interface PlaceRowGroup {
  title: string;
  ids: readonly PlaceId[];
}

interface PlaceOptionProps {
  placeId: PlaceId;
  places: PlacesState;
  onChoose: (place: PlaceId) => void;
}

const DEFAULT_YEARS = 10;

function listRowGroups({ places }: Messages): PlaceRowGroup[] {
  return [
    { title: places.everyone, ids: [WORLD_PLACE] },
    { title: places.blocs, ids: BLOC_IDS },
    { title: places.powers, ids: POWER_IDS },
    { title: places.regions, ids: REGION_IDS },
  ];
}

function describeHint(messages: Messages, { indicator, windowYears, getReport }: PlacesState): string {
  const report = getReport(WORLD_PLACE);
  const span = report ? describePlaceSpan(messages, report) : '';
  return messages.describePlaceMarks(
    indicator.id,
    span === '' ? messages.places.overYears(windowYears ?? DEFAULT_YEARS) : span,
  );
}

function PlaceOption({ placeId, places, onChoose }: PlaceOptionProps) {
  const messages = useMessages();
  const report = places.getReport(placeId);
  const verdict = report?.verdict ?? null;
  const word = verdict ? messages.places.verdicts[verdict] : messages.places.noVerdict;
  const state = report || places.hasFailed ? word : messages.loading;
  return (
    <button
      type="button"
      className="place-option"
      aria-pressed={placeId === places.place}
      title={state}
      onClick={() => onChoose(placeId)}
    >
      <VerdictMark verdict={verdict} />
      {getPlaceName(messages, placeId)}
      <span className="visually-hidden">, {state}</span>
    </button>
  );
}

function isControl(target: Element | null): boolean {
  return Boolean(target?.matches('button, input, select'));
}

export function PlaceChooser({ places, onHurry, onChoose }: PlaceChooserProps) {
  const messages = useMessages();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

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
    if (!isOpen) onHurry();
    setIsOpen(!isOpen);
  };

  const close = () => {
    setIsOpen(false);
    button.current?.focus();
  };

  const choose = (place: PlaceId) => {
    close();
    onChoose(place);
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
        ref={button}
        type="button"
        className="top-button place-button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={toggle}
      >
        <FilterIcon />
        <span className="top-button-text">
          <span className="top-button-name">{getPlaceName(messages, places.place)}</span>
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
                    places={places}
                    onChoose={choose}
                  />
                ))}
              </div>
            </div>
          ))}
          <p className="place-hint">{describeHint(messages, places)}</p>
        </div>
      )}
    </div>
  );
}
