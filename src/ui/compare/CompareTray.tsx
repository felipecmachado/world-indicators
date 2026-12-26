import { useState, type Ref } from 'react';
import type { CountriesByCode } from '../../app/atlasData';
import type { ComparedCountry } from '../../app/usePanels';
import type { Country } from '../../data/types';
import { useMessages } from '../../i18n';
import type { ComparisonRow, IndicatorView, Series } from '../../indicators';
import { BottomPanel } from '../bottom-panel/BottomPanel';
import { ComparedChips } from './ComparedChips';
import { CompareHistory } from './CompareHistory';
import { CompareTable } from './CompareTable';
import './compare.css';

export interface ComparisonProps {
  view: IndicatorView;
  annualSeries: Series | null;
  countries: CountriesByCode;
  compared: readonly ComparedCountry[];
  rows: readonly ComparisonRow[];
  onAdd: (country: Country) => void;
  onRemove: (country: Country) => void;
}

export interface CompareTrayProps extends ComparisonProps {
  ref: Ref<HTMLElement>;
  expandButton: Ref<HTMLButtonElement>;
  onExpand: () => void;
  onClose: () => void;
}

export function CompareTray(props: CompareTrayProps) {
  const { ref, expandButton, view, annualSeries, countries, compared, rows } = props;
  const { onAdd, onRemove, onExpand, onClose } = props;
  const messages = useMessages();
  const [emphasised, setEmphasised] = useState<string | null>(null);

  return (
    <BottomPanel
      ref={ref}
      expandButton={expandButton}
      label={messages.compare}
      closeLabel={messages.closeComparison}
      onExpand={onExpand}
      onClose={onClose}
      header={
        <>
          <h2 className="bottom-panel-title">{messages.compare}</h2>
          <ComparedChips
            countries={countries}
            compared={compared}
            onAdd={onAdd}
            onRemove={onRemove}
            onEmphasise={setEmphasised}
          />
          <p className="compare-limit">{messages.countryLimit}</p>
        </>
      }
    >
      {compared.length === 0 ? (
        <p className="compare-hint">{messages.comparisonHint}</p>
      ) : (
        <div className="compare-body">
          {annualSeries ? (
            <CompareHistory
              view={view}
              series={annualSeries}
              compared={compared}
              emphasised={emphasised}
              onEmphasise={setEmphasised}
            />
          ) : (
            <div className="compare-history">
              <div className="compare-frame" />
            </div>
          )}
          <CompareTable rows={rows} compared={compared} onShowAll={onExpand} />
        </div>
      )}
    </BottomPanel>
  );
}
