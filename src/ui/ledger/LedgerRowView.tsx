import { memo } from 'react';
import { useMessages } from '../../i18n';
import { getPeriodLabel, getYear, type DatedText } from '../../indicators';
import type { CountryFill } from '../../theme/fill';
import { toCssBackground } from '../../theme/fill';
import type { BarScale } from '../country/barScale';
import type { LedgerRow } from './ledgerRows';
import { SPARKLINE_HEIGHT, SPARKLINE_WIDTH, type Sparkline } from './sparkline';

export interface LedgerRowViewProps {
  row: LedgerRow;
  fill: CountryFill;
  scale: BarScale;
  sparkline: Sparkline | null;
  isOwnPeriod: boolean;
  isSelected: boolean;
  isTabStop: boolean;
  hasHistory: boolean;
  hasFigures: boolean;
  hasWorldShare: boolean;
}

interface EndCellProps {
  className: string;
  end: DatedText;
  isOwnPeriod: boolean;
}

interface HistoryLineProps {
  sparkline: Sparkline;
  year: number;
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

function HistoryLine({ sparkline, year }: HistoryLineProps) {
  const dot = sparkline.pointsByYear.get(year);
  return (
    <svg width={SPARKLINE_WIDTH} height={SPARKLINE_HEIGHT} aria-hidden="true">
      <path className="ledger-bridge" d={sparkline.bridgePath} />
      <path d={sparkline.path} />
      {sparkline.figures.map(({ x, y }) => (
        <circle key={x} className="ledger-figure" cx={x} cy={y} r="1.5" />
      ))}
      {dot && <circle cx={dot.x} cy={dot.y} r="3" />}
    </svg>
  );
}

export const LedgerRowView = memo(function LedgerRowView(props: LedgerRowViewProps) {
  const { row, fill, scale, sparkline, isOwnPeriod, isSelected, isTabStop } = props;
  const { hasHistory, hasFigures, hasWorldShare } = props;
  const messages = useMessages();
  const { leftPercent, widthPercent } = scale.place(row.value);
  const isLevel = row.from === null || row.to === null;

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
      {hasHistory && (
        <td className="ledger-history">
          {sparkline && <HistoryLine sparkline={sparkline} year={getYear(row.period)} />}
        </td>
      )}
      {hasFigures && (
        <td className="ledger-figures">{row.group === 'estimate' ? messages.estimate : messages.survey}</td>
      )}
    </tr>
  );
});
