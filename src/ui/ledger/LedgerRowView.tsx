import { memo } from 'react';
import { useMessages } from '../../i18n';
import { getPeriodLabel, getYear, type DatedText } from '../../indicators';
import type { CountryFill } from '../../theme/fill';
import { toCssBackground } from '../../theme/fill';
import type { BarScale } from '../country/barScale';
import '../status/status.css';
import { HistoryLine } from './HistoryLine';
import type { LedgerRow } from './ledgerRows';
import type { Sparkline } from './sparkline';

export interface LedgerRowViewProps {
  row: LedgerRow;
  fill: CountryFill;
  scale: BarScale;
  sparkline: Sparkline | null;
  isOwnPeriod: boolean;
  isSelected: boolean;
  isTabStop: boolean;
  hasFigures: boolean;
  hasWorldShare: boolean;
}

interface EndCellProps {
  className: string;
  end: DatedText;
  isOwnPeriod: boolean;
}

function EndCell({ className, end, isOwnPeriod }: EndCellProps) {
  const messages = useMessages();
  return (
    <td className={className}>
      {end.text}
      {isOwnPeriod && <small> {getPeriodLabel(messages, end.period)}</small>}
    </td>
  );
}

export const LedgerRowView = memo(function LedgerRowView(props: LedgerRowViewProps) {
  const { row, fill, scale, sparkline, isOwnPeriod, isSelected, isTabStop } = props;
  const { hasFigures, hasWorldShare } = props;
  const messages = useMessages();
  const { leftPercent, widthPercent } = scale.place(row.value);
  const isLevel = row.from === null || row.to === null;

  if (row.since !== null) {
    return (
      <tr data-iso3={row.iso3} data-selected={isSelected}>
        <th scope="row" className="ledger-country">
          <button type="button" tabIndex={isTabStop ? 0 : -1} aria-pressed={isSelected}>
            {row.name}
          </button>
        </th>
        <td className="ledger-region">{row.region}</td>
        <td className="ledger-measure">
          <span className="status-word">
            <span className="status-swatch" style={{ background: toCssBackground(fill) }} />
            {row.text}
          </span>
        </td>
        <td className="ledger-period">{row.since}</td>
      </tr>
    );
  }

  return (
    <tr data-iso3={row.iso3} data-selected={isSelected}>
      <td className="ledger-rank">{row.rank}</td>
      <th scope="row" className="ledger-country">
        <button type="button" tabIndex={isTabStop ? 0 : -1} aria-pressed={isSelected}>
          {row.name}
          {row.isEuroAreaFigure && <small> {messages.euroArea}</small>}
        </button>
      </th>
      <td className="ledger-region">{row.region}</td>
      {isLevel && isOwnPeriod && (
        <td className="ledger-period">{getPeriodLabel(messages, row.period)}</td>
      )}
      {row.from && <EndCell className="ledger-from" end={row.from} isOwnPeriod={isOwnPeriod} />}
      {row.to && <EndCell className="ledger-to" end={row.to} isOwnPeriod={isOwnPeriod} />}
      <td className="ledger-measure">
        <div className="ledger-bar">
          <div className="bar">
            {row.group !== 'none' && (
              <span
                className="bar-fill"
                style={{
                  left: `${leftPercent}%`,
                  width: `${widthPercent}%`,
                  background: toCssBackground(fill),
                }}
              />
            )}
            <span className="bar-zero" style={{ left: `${scale.zeroPercent}%` }} />
          </div>
          <span>{row.text}</span>
        </div>
      </td>
      {hasWorldShare && <td className="ledger-share">{row.worldShare}</td>}
      <td className="ledger-history">
        {sparkline && <HistoryLine sparkline={sparkline} year={getYear(row.period)} />}
      </td>
      {hasFigures && (
        <td className="ledger-figures">{row.group === 'estimate' ? messages.estimate : messages.survey}</td>
      )}
    </tr>
  );
});
