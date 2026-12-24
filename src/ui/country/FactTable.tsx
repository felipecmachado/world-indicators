import { useMessages } from '../../i18n';
import { getPeriodLabel, markEstimate, type CountryFact, type DatedText } from '../../indicators';

export interface FactTableProps {
  facts: readonly CountryFact[];
}

interface KnownFact extends CountryFact {
  latest: DatedText;
}

function isKnown(fact: CountryFact): fact is KnownFact {
  return fact.latest !== null;
}

export function FactTable({ facts }: FactTableProps) {
  const messages = useMessages();
  const known = facts.filter(isKnown);
  if (known.length === 0) return null;

  return (
    <section className="sheet-section">
      <h3 className="small-caps" id="facts-title">
        {messages.otherIndicators}
      </h3>
      <table className="sheet-table facts" aria-labelledby="facts-title">
        <tbody>
          {known.map(({ id, name, latest }) => (
            <tr key={id}>
              <th scope="row">
                {name}, {getPeriodLabel(messages, latest.period)}
              </th>
              <td>{markEstimate(messages, latest.text, latest.isEstimate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
