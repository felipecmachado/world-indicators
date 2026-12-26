import type { ReactNode } from 'react';
import { useMessages } from '../../i18n';
import type { Verdict } from '../../indicators';
import './place.css';

export interface VerdictMarkProps {
  verdict: Verdict | null;
}

const GLYPHS: Record<Verdict, ReactNode> = {
  improving: <path d="M7 2.5l5 8.5H2z" fill="currentColor" stroke="none" />,
  slowing: <path d="M7 3.5l4 7H3z" strokeWidth="1.6" />,
  steady: <path d="M2.5 5.2h9M2.5 8.8h9" strokeWidth="1.8" />,
  worsening: <path d="M7 11.5L2 3h10z" fill="currentColor" stroke="none" />,
  rising: <path d="M3 11l7.5-7.5M5.5 3h5.5v5.5" strokeWidth="1.8" />,
  falling: <path d="M3 3l7.5 7.5M5.5 11h5.5V5.5" strokeWidth="1.8" />,
};

export function VerdictMark({ verdict }: VerdictMarkProps) {
  return (
    <span className="verdict-mark" data-verdict={verdict ?? 'none'}>
      <svg className="icon" viewBox="0 0 14 14" aria-hidden="true">
        {verdict && GLYPHS[verdict]}
      </svg>
    </span>
  );
}

export function SlowingMark() {
  return (
    <svg className="icon slowing-mark" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      {GLYPHS.slowing}
    </svg>
  );
}

export function VerdictWord({ verdict }: VerdictMarkProps) {
  const { places } = useMessages();
  return (
    <span className="verdict-word">
      <VerdictMark verdict={verdict} />
      {verdict ? places.verdicts[verdict] : <em>{places.noVerdict}</em>}
    </span>
  );
}
