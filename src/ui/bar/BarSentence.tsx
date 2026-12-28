import { useRef, type RefObject } from 'react';
import type { CountriesByCode, FactsById } from '../../app/atlasData';
import type { ChooserName } from '../../app/shortcuts';
import type { ChangeView } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import type { ComparedCountry } from '../../app/useScope';
import type { ChosenYear } from '../../app/viewChoice';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages, type Messages } from '../../i18n';
import {
  describeWhen,
  getSeriesTitle,
  isQuarterly,
  type ChangeWindow,
  type Indicator,
  type IndicatorId,
  type IndicatorView,
  type PlaceId,
  type WhenLabel,
} from '../../indicators';
import type { CountriesLabel } from '../../i18n/phrases';
import { IndicatorSearch } from '../search/IndicatorSearch';
import { BarChip } from './BarChip';
import { BarChooser } from './BarChooser';
import { WhenChooser } from './WhenChooser';
import { WhereChooser } from './WhereChooser';

export interface BarSentenceProps {
  whenButton: RefObject<HTMLButtonElement | null>;
  indicator: Indicator;
  isPending: boolean;
  facts: FactsById;
  recentIds: readonly IndicatorId[];
  view: IndicatorView | null;
  windows: readonly ChangeWindow[];
  chosenYear: ChosenYear | null;
  places: PlacesState;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  isPlaying: boolean;
  opened: ChooserName | null;
  isAskingCountry: boolean;
  onOpen: (chooser: ChooserName) => void;
  onClose: () => void;
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
  onChoosePlace: (place: PlaceId) => void;
  onToggleCountry: (country: Country) => void;
  onClearCountries: () => void;
  onTogglePlay: () => void;
  onChooseYear: (year: number) => void;
  onChangeView: ChangeView;
}

function repeat(text: string): WhenLabel {
  return { text, short: text };
}

function nameWhere(
  { bar, language }: Messages,
  place: PlaceId,
  compared: readonly ComparedCountry[],
): CountriesLabel {
  if (compared.length > 0) {
    return bar.inCountries(compared.map(({ country }) => getDisplayName(language, country)));
  }
  const phrase = bar.inPlace(place);
  return { ...phrase, shortName: phrase.name };
}

export function BarSentence(props: BarSentenceProps) {
  const { whenButton, indicator, isPending, facts, recentIds, view, windows, chosenYear, places } = props;
  const { countries, compared, isAskingCountry, isPlaying, opened, onOpen, onClose, onHurry, onPick, onChoosePlace } = props;
  const { onToggleCountry, onClearCountries, onTogglePlay, onChooseYear, onChangeView } = props;
  const messages = useMessages();
  const { bar } = messages;
  const what = useRef<HTMLButtonElement>(null);
  const where = useRef<HTMLButtonElement>(null);
  const { preposition, name, shortName } = nameWhere(messages, places.place, compared);
  const isLoading = isPending || view === null;

  const closeFinder = () => {
    onClose();
    what.current?.focus();
  };

  return (
    <div className="bar-sentence" role="group" aria-label={bar.sentence}>
      <div className="bar-part bar-what">
        <BarChip
          buttonRef={what}
          name={bar.what}
          label={repeat(getSeriesTitle(messages, indicator))}
          shortcut="/"
          isOpen={opened === 'what'}
          onPress={() => onOpen('what')}
        />
        {opened === 'what' && (
          <IndicatorSearch
            current={indicator}
            facts={facts}
            recentIds={recentIds}
            onHurry={onHurry}
            onPick={onPick}
            onClose={closeFinder}
          />
        )}
      </div>
      <div className="bar-rest">
        <span className="bar-in">{preposition}</span>
        <BarChooser
          buttonRef={where}
          name={bar.where}
          label={{ text: name, short: shortName }}
          shortcut="W"
          isOpen={opened === 'where'}
          isDisabled={false}
          onOpen={() => onOpen('where')}
          onClose={onClose}
        >
          <WhereChooser
            places={places}
            countries={countries}
            compared={compared}
            isQuarterlyShown={isQuarterly(indicator)}
            isAskingCountry={isAskingCountry}
            onChoose={onChoosePlace}
            onToggleCountry={onToggleCountry}
            onClearCountries={onClearCountries}
            onClose={onClose}
          />
        </BarChooser>
        <BarChooser
          buttonRef={whenButton}
          name={bar.when}
          label={isLoading ? repeat(messages.loading) : describeWhen(messages, view)}
          shortcut="T"
          isOpen={opened === 'when' && view !== null}
          isDisabled={view === null}
          onOpen={() => onOpen('when')}
          onClose={onClose}
        >
          {view && (
            <WhenChooser
              view={view}
              windows={windows}
              chosenYear={chosenYear}
              places={places}
              isPlaying={isPlaying}
              onTogglePlay={onTogglePlay}
              onChooseYear={onChooseYear}
              onChangeView={onChangeView}
              onClose={onClose}
            />
          )}
        </BarChooser>
      </div>
    </div>
  );
}
