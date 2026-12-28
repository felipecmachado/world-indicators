import type { MouseEvent, ReactNode } from 'react';
import type { ComparedCountry } from '../../app/useScope';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import { CloseIcon } from '../icons';
import type { Emphasise } from './emphasis';
import './compare.css';

export interface ComparedChipsProps {
  compared: readonly ComparedCountry[];
  onRemove?: (country: Country) => void;
  onEmphasise?: Emphasise;
  children?: ReactNode;
}

interface ComparedChipProps {
  compared: ComparedCountry;
  onRemove?: (country: Country) => void;
  onEmphasise?: Emphasise;
}

const MANY_COUNTRIES = 5;

function ComparedChip({ compared, onRemove, onEmphasise }: ComparedChipProps) {
  const messages = useMessages();
  const { iso3, color, country } = compared;
  const name = getDisplayName(messages.language, country);

  const remove = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    currentTarget.closest<HTMLElement>('.full-page, [role="dialog"]')?.focus({ preventScroll: true });
    onEmphasise?.(null);
    onRemove?.(country);
  };

  return (
    <li
      className="compare-chip"
      onPointerEnter={() => onEmphasise?.(iso3)}
      onPointerLeave={() => onEmphasise?.(null)}
      onFocus={() => onEmphasise?.(iso3)}
      onBlur={() => onEmphasise?.(null)}
    >
      <span className="compare-swatch" style={{ background: color }} />
      <span className="compare-name" title={name}>
        {name}
      </span>
      {onRemove && (
        <button type="button" aria-label={messages.removeCountry(name)} onClick={remove}>
          <CloseIcon />
        </button>
      )}
    </li>
  );
}

export function ComparedChips(props: ComparedChipsProps) {
  const { compared, onRemove, onEmphasise, children } = props;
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
      {children && <li>{children}</li>}
    </ul>
  );
}
