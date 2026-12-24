import { useMemo, type MouseEvent } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import { MAX_COMPARED } from '../../app/comparison';
import type { ComparedCountry } from '../../app/usePanels';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import { CloseIcon } from '../icons';
import { CountryPicker } from './CountryPicker';
import type { Emphasise } from './emphasis';

export interface ComparedChipsProps {
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  onAdd: (country: Country) => void;
  onRemove: (country: Country) => void;
  onEmphasise: Emphasise;
}

interface ComparedChipProps {
  compared: ComparedCountry;
  onRemove: (country: Country) => void;
  onEmphasise: Emphasise;
}

const MANY_COUNTRIES = 5;

function ComparedChip({ compared, onRemove, onEmphasise }: ComparedChipProps) {
  const messages = useMessages();
  const { iso3, color, country } = compared;
  const name = getDisplayName(messages.language, country);

  const remove = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    currentTarget.closest('section')?.focus({ preventScroll: true });
    onEmphasise(null);
    onRemove(country);
  };

  return (
    <li
      className="compare-chip"
      onPointerEnter={() => onEmphasise(iso3)}
      onPointerLeave={() => onEmphasise(null)}
      onFocus={() => onEmphasise(iso3)}
      onBlur={() => onEmphasise(null)}
    >
      <span className="compare-swatch" style={{ background: color }} />
      <span className="compare-name" title={name}>
        {name}
      </span>
      <button type="button" aria-label={messages.removeCountry(name)} onClick={remove}>
        <CloseIcon />
      </button>
    </li>
  );
}

export function ComparedChips(props: ComparedChipsProps) {
  const { countries, compared, onAdd, onRemove, onEmphasise } = props;
  const others = useMemo(
    () => [...countries.values()].filter((country) => !compared.some(({ iso3 }) => iso3 === country.iso3)),
    [countries, compared],
  );

  return (
    <ul className="compare-chips" data-compact={compared.length >= MANY_COUNTRIES}>
      {compared.map((country) => (
        <ComparedChip
          key={country.iso3}
          compared={country}
          onRemove={onRemove}
          onEmphasise={onEmphasise}
        />
      ))}
      {compared.length < MAX_COMPARED && (
        <li>
          <CountryPicker countries={others} onPick={onAdd} />
        </li>
      )}
    </ul>
  );
}
