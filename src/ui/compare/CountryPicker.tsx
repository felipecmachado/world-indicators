import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import { MAX_COMPARED } from '../../app/comparison';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import { searchCountries } from '../../data/searchCountries';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import './compare.css';

export interface CountryPickerProps {
  countries: CountriesByCode;
  compared: readonly Pick<ComparedCountry, 'iso3'>[];
  onPick: (country: Country) => void;
}

interface CountryFieldProps {
  countries: readonly Country[];
  onPick: (country: Country) => void;
  onEscape: () => void;
  onBlur: () => void;
}

const MAX_RESULTS = 6;

function CountryField({ countries, onPick, onEscape, onBlur }: CountryFieldProps) {
  const messages = useMessages();
  const listId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const results = useMemo(
    () => searchCountries(messages, countries, query).slice(0, MAX_RESULTS),
    [messages, countries, query],
  );
  const active = results.at(activeIndex);
  const getResultId = ({ iso3 }: Country) => `${listId}-${iso3}`;

  useEffect(() => field.current?.focus(), []);

  const changeQuery = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setQuery(target.value);
    setActiveIndex(0);
  };

  const moveActive = (step: number) => {
    if (results.length > 0) setActiveIndex((activeIndex + step + results.length) % results.length);
  };

  const handleKey = (event: KeyboardEvent) => {
    const actions: Partial<Record<string, () => void>> = {
      ArrowDown: () => moveActive(1),
      ArrowUp: () => moveActive(-1),
      Enter: () => active && onPick(active),
      Escape: onEscape,
    };
    const action = actions[event.key];
    if (!action || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  };

  return (
    <div className="country-picker">
      <input
        ref={field}
        type="search"
        role="combobox"
        className="panel-field"
        aria-label={messages.findCountry}
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-activedescendant={active && getResultId(active)}
        placeholder={messages.findCountry}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={changeQuery}
        onKeyDown={handleKey}
        onBlur={onBlur}
      />
      <ul id={listId} className="country-results" role="listbox" aria-label={messages.addCountry}>
        {results.map((country, index) => (
          <li
            key={country.iso3}
            id={getResultId(country)}
            role="option"
            aria-selected={index === activeIndex}
            onPointerMove={() => setActiveIndex(index)}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => onPick(country)}
          >
            {getDisplayName(messages.language, country)}
          </li>
        ))}
        {results.length === 0 && (
          <li role="option" aria-selected="false" aria-disabled="true" className="country-none">
            {messages.noCountryFound}
          </li>
        )}
      </ul>
    </div>
  );
}

export function CountryPicker({ countries, compared, onPick }: CountryPickerProps) {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const shouldRefocus = useRef(false);
  const others = useMemo(() => {
    const picked = new Set(compared.map(({ iso3 }) => iso3));
    return [...countries.values()].filter(({ iso3 }) => !picked.has(iso3));
  }, [countries, compared]);

  useEffect(() => {
    if (isOpen || !shouldRefocus.current) return;
    shouldRefocus.current = false;
    button.current?.focus();
  }, [isOpen]);

  const closeAndRefocus = () => {
    shouldRefocus.current = true;
    setIsOpen(false);
  };

  const pick = (country: Country) => {
    field.current?.closest<HTMLElement>('.full-page')?.focus({ preventScroll: true });
    closeAndRefocus();
    onPick(country);
  };

  if (compared.length >= MAX_COMPARED) return null;
  if (isOpen) {
    return (
      <div ref={field}>
        <CountryField
          countries={others}
          onPick={pick}
          onEscape={closeAndRefocus}
          onBlur={() => setIsOpen(false)}
        />
      </div>
    );
  }
  return (
    <button
      ref={button}
      type="button"
      className="compare-add"
      aria-haspopup="listbox"
      onClick={() => setIsOpen(true)}
    >
      + {messages.addCountry}
    </button>
  );
}
