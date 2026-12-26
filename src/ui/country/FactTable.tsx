import { useMessages } from '../../i18n';
import { getPeriodLabel, markEstimate, type CountryFact } from '../../indicators';
import { PendingFigure, PendingPeriod } from '../pending/PendingFigure';

export interface FactTableProps {
  facts: readonly CountryFact[];
}

export function FactTable({ facts }: FactTableProps) {
  const messages = useMessages();
  const shown = facts.filter(({ latest, isPending }) => latest !== null || isPending);
  if (shown.length === 0) return null;

  return (
    <section className="sheet-section">
      <h3 className="small-caps" id="facts-title">
        {messages.otherIndicators}
      </h3>
      <table
        className="sheet-table facts"
        aria-labelledby="facts-title"
        aria-busy={shown.some(({ isPending }) => isPending)}
      >
        <tbody>
          {shown.map(({ id, name, latest }) => (
            <tr key={id}>
              <th scope="row">
                {name}
                {latest ? `, ${getPeriodLabel(messages, latest.period)}` : <PendingPeriod />}
              </th>
              <td>
                {latest ? markEstimate(messages, latest.text, latest.isEstimate) : <PendingFigure />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
