import { useRef, type RefObject } from 'react';
import type { FactsById } from '../../app/atlasData';
import type { ChooserName } from '../../app/shortcuts';
import type { ChangeView } from '../../app/useAtlas';
import type { PlacesState } from '../../app/usePlaces';
import type { ChosenYear } from '../../app/viewChoice';
import { useMessages } from '../../i18n';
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
  isPlaying: boolean;
  canPlay: boolean;
  opened: ChooserName | null;
  onOpen: (chooser: ChooserName) => void;
  onClose: () => void;
  onHurry: (indicator: Indicator) => void;
  onPick: (indicator: Indicator) => void;
  onChoosePlace: (place: PlaceId) => void;
  onTogglePlay: () => void;
  onChooseYear: (year: number) => void;
  onChangeView: ChangeView;
}

function repeat(text: string): WhenLabel {
  return { text, short: text };
}

export function BarSentence(props: BarSentenceProps) {
  const { whenButton, indicator, isPending, facts, recentIds, view, windows, chosenYear, places } = props;
  const { isPlaying, canPlay, opened, onOpen, onClose, onHurry, onPick, onChoosePlace } = props;
  const { onTogglePlay, onChooseYear, onChangeView } = props;
  const messages = useMessages();
  const { bar } = messages;
  const what = useRef<HTMLButtonElement>(null);
  const where = useRef<HTMLButtonElement>(null);
  const { preposition, name } = bar.inPlace(places.place);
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
          label={repeat(name)}
          shortcut="W"
          isOpen={opened === 'where'}
          isDisabled={false}
          onOpen={() => onOpen('where')}
          onClose={onClose}
        >
          <WhereChooser
            places={places}
            isQuarterlyShown={isQuarterly(indicator)}
            onChoose={onChoosePlace}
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
              canPlay={canPlay}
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
