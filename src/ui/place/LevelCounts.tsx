import { useMessages, type Messages } from '../../i18n';
import {
  createLevelLens,
  describeBandRange,
  type Indicator,
  type LevelBand,
} from '../../indicators';
import '../status/status.css';

export interface LevelCountsProps {
  indicator: Indicator;
  bands: readonly LevelBand[];
}

function describeRange(messages: Messages, indicator: Indicator, { from, to }: LevelBand): string {
  return describeBandRange(messages, createLevelLens(indicator), from, to);
}

export function describeLevelCounts(
  messages: Messages,
  indicator: Indicator,
  bands: readonly LevelBand[],
): string {
  return bands
    .map((band) => `${describeRange(messages, indicator, band)}: ${band.count}`)
    .join(', ');
}

export function LevelCounts({ indicator, bands }: LevelCountsProps) {
  const messages = useMessages();
  return (
    <ul className="status-list status-counts">
      {bands.map((band) => (
        <li key={band.color}>
          <span className="status-swatch" style={{ background: band.color }} />
          <span>{describeRange(messages, indicator, band)}</span>
          <strong>{band.count}</strong>
        </li>
      ))}
    </ul>
  );
}
