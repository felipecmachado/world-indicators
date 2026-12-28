import { useRef, type RefObject } from 'react';
import type { CountriesByCode, FactsById } from '../../app/atlasData';
import type { ColourScope } from '../../app/colourScope';
import type { ChooserName } from '../../app/shortcuts';
import type { ChangeView } from '../../app/useAtlas';
import type { BandSelection } from '../../app/useBandSelection';
import type { PlacesState } from '../../app/usePlaces';
import type { YearControls } from '../../app/usePlayback';
import type { ComparedCountry } from '../../app/useScope';
import type { ChosenYear } from '../../app/viewChoice';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages, type Messages } from '../../i18n';
import {
  describeColours,
  describeWhen,
  type ChangeWindow,
  type Indicator,
  type IndicatorId,
  type IndicatorView,
  type PlaceId,
  type WhenLabel,
} from '../../indicators';
import type { CountriesLabel } from '../../i18n/phrases';
import { LinkButton } from '../share/LinkButton';
import { BarChooser } from './BarChooser';
import { BarSearch } from './BarSearch';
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
  openCountry: Country | null;
  bands: BandSelection;
  colours: ColourScope | null;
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
  yearControls: YearControls;
  onChangeView: ChangeView;
  onCopyLink: (() => void) | null;
}

type WhereScope = Pick<BarSentenceProps, 'view' | 'places' | 'compared' | 'openCountry' | 'colours'>;

function repeat(text: string): WhenLabel {
  return { text, short: text };
}

function nameWhere(messages: Messages, scope: WhereScope): CountriesLabel {
  const { bar, language } = messages;
  const { view, places, compared, openCountry, colours } = scope;
  const { group, members, place } = places;
  if (openCountry && compared.length === 0) {
    const phrase = bar.inCountry(getDisplayName(language, openCountry));
    return { ...phrase, shortName: phrase.name };
  }
  if (view && colours) {
    const request = { view, group, members, pressed: colours.indexes };
    return describeColours(messages, request, colours.count);
  }
  if (compared.length > 0) {
    return bar.inCountries(compared.map(({ country }) => getDisplayName(language, country)));
  }
  const phrase = bar.inPlace(place);
  return { ...phrase, shortName: phrase.name };
}

export function BarSentence(props: BarSentenceProps) {
  const { whenButton, indicator, isPending, facts, recentIds, view, windows, chosenYear, places } = props;
  const { countries, compared, openCountry, bands, colours, isAskingCountry, isPlaying, opened, onOpen, onClose, onHurry, onPick, onChoosePlace } = props;
  const { onToggleCountry, onClearCountries, onTogglePlay, yearControls, onChangeView, onCopyLink } = props;
  const messages = useMessages();
  const { bar } = messages;
  const where = useRef<HTMLButtonElement>(null);
  const { preposition, name, shortName } = nameWhere(messages, {
    view,
    places,
    compared,
    openCountry,
    colours,
  });
  const isLoading = isPending || view === null;

  return (
    <div className="bar-sentence" role="group" aria-label={bar.sentence}>
      <BarSearch
        indicator={indicator}
        facts={facts}
        recentIds={recentIds}
        isOpen={opened === 'what'}
        onOpen={() => onOpen('what')}
        onClose={onClose}
        onHurry={onHurry}
        onPick={onPick}
      />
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
            view={view}
            places={places}
            countries={countries}
            compared={compared}
            bands={bands}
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
              facts={facts}
              windows={windows}
              chosenYear={chosenYear}
              places={places}
              isPlaying={isPlaying}
              onTogglePlay={onTogglePlay}
              yearControls={yearControls}
              onChangeView={onChangeView}
              onClose={onClose}
            />
          )}
        </BarChooser>
        {onCopyLink && <LinkButton onCopyLink={onCopyLink} />}
      </div>
    </div>
  );
}
