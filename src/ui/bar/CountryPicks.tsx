import { useMemo, useState } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import { searchCountries } from '../../data/searchCountries';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import { ComparedChips } from '../compare/ComparedChips';

export interface CountryPicksProps {
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  isFirstStop: boolean;
  onToggle: (country: Country) => void;
  onClear: () => void;
}

const MAX_RESULTS = 6;

export function CountryPicks(props: CountryPicksProps) {
  const { countries, compared, isFirstStop, onToggle, onClear } = props;
  const messages = useMessages();
  const { bar } = messages;
  const [query, setQuery] = useState('');
  const results = useMemo(
    () =>
      query.trim() === ''
        ? []
        : searchCountries(messages, [...countries.values()], query).slice(0, MAX_RESULTS),
    [messages, countries, query],
  );
  const picked = new Set(compared.map(({ iso3 }) => iso3));

  return (
    <section className="country-picks" aria-label={bar.countries}>
      <div className="country-picks-head">
        <h3 className="small-caps">{bar.countries}</h3>
        {compared.length > 0 && (
          <>
            <span role="status">{bar.countPicked(compared.length)}</span>
            <button type="button" onClick={onClear}>
              {bar.clearPicked}
            </button>
          </>
        )}
      </div>
      {compared.length > 0 && <ComparedChips compared={compared} onRemove={onToggle} />}
      <input
        type="search"
        className="panel-field"
        data-first-stop={isFirstStop}
        aria-label={messages.findCountry}
        placeholder={messages.findCountry}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={({ target }) => setQuery(target.value)}
      />
      {results.map((country) => (
        <label key={country.iso3} className="country-pick">
          <input
            type="checkbox"
            checked={picked.has(country.iso3)}
            onChange={() => onToggle(country)}
          />
          {getDisplayName(messages.language, country)}
        </label>
      ))}
      {query.trim() !== '' && results.length === 0 && (
        <p className="chooser-note" role="status">
          {messages.noCountryFound}
        </p>
      )}
      <p className="chooser-note">{bar.pickedNote}</p>
    </section>
  );
}
