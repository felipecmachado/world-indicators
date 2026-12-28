import { useState, type Ref } from 'react';
import type { ChangeView } from '../../app/useAtlas';
import { useMessages } from '../../i18n';
import { describeLedgerPeriod, getLastYear, hasStatuses, isQuarterly, type ChangeWindow } from '../../indicators';
import { FullPage } from '../full-page/FullPage';
import { WindowPicker } from '../legend/WindowPicker';
import { ComparedChips } from './ComparedChips';
import { CompareHistory } from './CompareHistory';
import type { ComparisonProps } from './CompareTray';
import { CountryRows } from './CountryRows';
import './compare.css';
import './compare-page.css';

export interface ComparePageProps extends ComparisonProps {
  backButton: Ref<HTMLButtonElement>;
  windows: readonly ChangeWindow[];
  changeWindow: ChangeWindow | null;
  onChangeView: ChangeView;
  onBack: () => void;
}

export function ComparePage(props: ComparePageProps) {
  const { backButton, view, annualSeries, countries, compared, rows } = props;
  const { windows, changeWindow, onAdd, onRemove, onChangeView, onBack } = props;
  const messages = useMessages();
  const [emphasised, setEmphasised] = useState<string | null>(null);
  const { indicator } = view.lens;
  const { name } = messages.indicators[indicator.id];

  return (
    <FullPage
      backButton={backButton}
      label={`${messages.compareCountries}: ${name}`}
      onBack={onBack}
      header={
        <>
          <h2 className="bottom-panel-title">
            {name}, {describeLedgerPeriod(messages, view)}
          </h2>
          <p className="compare-limit">{messages.countryLimit}</p>
          {changeWindow !== null && !isQuarterly(indicator) && !hasStatuses(indicator) && (
            <div className="compare-window">
              <span className="small-caps">{messages.change}</span>
              <WindowPicker
                current={changeWindow}
                lastYear={getLastYear(view)}
                supported={windows}
                onChange={(windowYears) => onChangeView({ windowYears })}
              />
            </div>
          )}
          <ComparedChips
            countries={countries}
            compared={compared}
            onAdd={onAdd}
            onRemove={onRemove}
            onEmphasise={setEmphasised}
          />
        </>
      }
    >
      {compared.length === 0 ? (
        <p className="compare-hint">{messages.addComparedHint}</p>
      ) : (
        <div className="compare-page">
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
          <CountryRows rows={rows} compared={compared} onEmphasise={setEmphasised} />
        </div>
      )}
    </FullPage>
  );
}
