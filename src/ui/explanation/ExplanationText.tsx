import { useMessages } from '../../i18n';
import { explainIndicator, type Indicator, type SeriesFacts } from '../../indicators';
import { MarkIcon } from '../icons';
import { PendingFigure } from '../pending/PendingFigure';
import './explanation.css';

export interface ExplanationTextProps {
  indicator: Indicator;
  facts: SeriesFacts | null;
}

export function ExplanationText({ indicator, facts }: ExplanationTextProps) {
  const messages = useMessages();
  const { explanationParts: parts, kindDetails } = messages;
  const { kinds, measures, reading, origin, keepInMind } = explainIndicator(
    messages,
    indicator,
    facts,
  );
  return (
    <div className="explanation">
      {kinds.length > 0 && (
        <ul className="explanation-kinds">
          {kinds.map((mark) => (
            <li key={mark}>
              <MarkIcon mark={mark} />
              {kindDetails[mark]}
            </li>
          ))}
        </ul>
      )}
      <h3 className="small-caps">{parts.measures}</h3>
      <p>{measures}</p>
      <h3 className="small-caps">{parts.reading}</h3>
      <p>{reading}</p>
      <h3 className="small-caps">{parts.origin}</h3>
      <p className="explanation-origin" data-pending={origin === null}>
        {origin ?? <PendingFigure />}
      </p>
      <h3 className="small-caps">{parts.keepInMind}</h3>
      <p>{keepInMind}</p>
    </div>
  );
}
