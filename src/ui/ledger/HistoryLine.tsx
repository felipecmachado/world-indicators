import { SPARKLINE_HEIGHT, SPARKLINE_WIDTH, type Sparkline } from './sparkline';
import './ledger.css';

export interface HistoryLineProps {
  sparkline: Sparkline;
  year: number;
}

export function HistoryLine({ sparkline, year }: HistoryLineProps) {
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
