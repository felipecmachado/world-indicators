import { useRef } from 'react';
import type { PlacesState } from '../../app/usePlaces';
import { useMessages, type Messages } from '../../i18n';
import { describePlaceSpan, WORLD_PLACE, type PlaceId } from '../../indicators';
import { PlaceMenu, type PlaceMark } from './PlaceMenu';

export interface PlaceChooserProps {
  places: PlacesState;
  onHurry: () => void;
  onChoose: (place: PlaceId) => void;
  onClear: () => void;
}

interface PlaceHintProps {
  places: PlacesState;
}

const DEFAULT_YEARS = 10;

function describeHint(messages: Messages, { indicator, windowYears, getReport }: PlacesState): string {
  const report = getReport(WORLD_PLACE);
  const span = report ? describePlaceSpan(messages, report) : '';
  return messages.describePlaceMarks(
    indicator.id,
    span === '' ? messages.places.overYears(windowYears ?? DEFAULT_YEARS) : span,
  );
}

function PlaceHint({ places }: PlaceHintProps) {
  return <p className="place-hint">{describeHint(useMessages(), places)}</p>;
}

export function PlaceChooser({ places, onHurry, onChoose, onClear }: PlaceChooserProps) {
  const messages = useMessages();
  const button = useRef<HTMLButtonElement>(null);

  const getMark = (placeId: PlaceId): PlaceMark => {
    const report = places.getReport(placeId);
    const verdict = report?.verdict ?? null;
    const word = verdict ? messages.places.verdicts[verdict] : messages.places.noVerdict;
    return { verdict, word: report || places.hasFailed ? word : messages.loading };
  };

  return (
    <PlaceMenu
      buttonRef={button}
      place={places.place}
      getMark={getMark}
      hint={<PlaceHint places={places} />}
      onOpen={onHurry}
      onChoose={onChoose}
      onClear={onClear}
    />
  );
}
