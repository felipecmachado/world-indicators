import type { Verdict } from '../../indicators';
import { VerdictWord } from '../place/VerdictMark';
import './chart.css';

export interface LineSampleProps {
  isMain: boolean;
  verdict: Verdict | null;
}

export interface VerdictKeyProps {
  verdicts: readonly Verdict[];
}

const SAMPLE = 'M3 4H21';

export function LineSample({ isMain, verdict }: LineSampleProps) {
  return (
    <svg className="line-sample" width="24" height="8" aria-hidden="true">
      <g className="chart-line" data-main={isMain} data-verdict={verdict ?? undefined}>
        {verdict && <path className="chart-stroke chart-edge" d={SAMPLE} />}
        <path className={verdict ? 'chart-stroke chart-judged' : 'chart-stroke'} d={SAMPLE} />
      </g>
    </svg>
  );
}

export function VerdictKey({ verdicts }: VerdictKeyProps) {
  if (verdicts.length === 0) return null;
  return (
    <ul className="verdict-key">
      {verdicts.map((verdict) => (
        <li key={verdict}>
          <LineSample isMain verdict={verdict} />
          <VerdictWord verdict={verdict} />
        </li>
      ))}
    </ul>
  );
}
