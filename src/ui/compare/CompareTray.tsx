import { useMemo, type MouseEvent, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import { MAX_COMPARED } from '../../app/comparison';
import type { ComparedCountry } from '../../app/usePanels';
import { getDisplayName } from '../../data/displayName';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import {
  isQuarterly,
  type ComparisonRow,
  type IndicatorView,
  type Series,
} from '../../indicators';
import { BottomPanel } from '../bottom-panel/BottomPanel';
import { CloseIcon } from '../icons';
import { CompareHistory } from './CompareHistory';
import { CompareTable } from './CompareTable';
import { CountryPicker } from './CountryPicker';
import './compare.css';

export interface CompareTrayProps {
  ref: Ref<HTMLElement>;
  view: IndicatorView;
  annualSeries: Series | null;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  rows: readonly ComparisonRow[];
  onAdd: (country: Country) => void;
  onRemove: (country: Country) => void;
  onClose: () => void;
}

interface ComparedChipProps {
  compared: ComparedCountry;
  onRemove: (country: Country) => void;
}

function ComparedChip({ compared: { color, country }, onRemove }: ComparedChipProps) {
  const messages = useMessages();
  const name = getDisplayName(messages.language, country);

  const remove = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    currentTarget.closest('section')?.focus({ preventScroll: true });
    onRemove(country);
  };

  return (
    <li className="compare-chip">
      <span className="compare-swatch" style={{ background: color }} />
      <span className="compare-name">{name}</span>
      <button type="button" aria-label={messages.removeCountry(name)} onClick={remove}>
        <CloseIcon />
      </button>
    </li>
  );
}

export function CompareTray(props: CompareTrayProps) {
  const { ref, view, annualSeries, countries, compared, rows, onAdd, onRemove, onClose } = props;
  const messages = useMessages();
  const { indicator } = view.lens;
  const others = useMemo(
    () => [...countries.values()].filter((country) => !compared.some(({ iso3 }) => iso3 === country.iso3)),
    [countries, compared],
  );

  return (
    <BottomPanel
      ref={ref}
      label={messages.compare}
      closeLabel={messages.closeComparison}
      onClose={onClose}
      header={
        <>
          <h2 className="bottom-panel-title">{messages.compare}</h2>
          <ul className="compare-chips">
            {compared.map((country) => (
              <ComparedChip key={country.iso3} compared={country} onRemove={onRemove} />
            ))}
            {compared.length < MAX_COMPARED && (
              <li>
                <CountryPicker countries={others} onPick={onAdd} />
              </li>
            )}
          </ul>
          <p className="compare-limit">{messages.countryLimit}</p>
        </>
      }
    >
      {compared.length === 0 ? (
        <p className="compare-hint">{messages.comparisonHint}</p>
      ) : (
        <div className="compare-body">
          {annualSeries && (
            <CompareHistory
              indicator={indicator}
              series={annualSeries}
              compared={compared}
              chosenYear={isQuarterly(indicator) ? null : view.span.to}
            />
          )}
          <CompareTable rows={rows} compared={compared} />
        </div>
      )}
    </BottomPanel>
  );
}
