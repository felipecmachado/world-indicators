import { useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import type { Verdict } from '../../indicators';
import { VerdictMark } from '../place/VerdictMark';
import { ReportTip, type ReportTipProps } from './ReportTip';

export interface VerdictSquare {
  id: string;
  text: string;
}

export type OpenSquare = (id: string, isAdding: boolean) => void;

export interface SquareCluster {
  verdict: Verdict | null;
  isJudged: boolean;
  color?: string;
  label?: string;
  isLabelHidden?: boolean;
  squares: readonly VerdictSquare[];
}

export interface VerdictSquaresProps {
  clusters: readonly SquareCluster[];
  onOpen?: OpenSquare;
}

interface SquareProps extends HTMLAttributes<HTMLElement> {
  'data-verdict': string | undefined;
}

const TIP_GAP = 6;

function moveSquareFocus(event: KeyboardEvent<HTMLDivElement>): void {
  const squares = [...event.currentTarget.querySelectorAll<HTMLElement>('.report-square')];
  const index = squares.findIndex((square) => square === event.target);
  const targets: Partial<Record<string, number>> = {
    ArrowLeft: index - 1,
    ArrowUp: index - 1,
    ArrowRight: index + 1,
    ArrowDown: index + 1,
    Home: 0,
    End: squares.length - 1,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  squares[Math.min(squares.length - 1, Math.max(0, target))]?.focus();
}

export function VerdictSquares({ clusters, onOpen }: VerdictSquaresProps) {
  const [tip, setTip] = useState<ReportTipProps | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const ids = clusters.flatMap(({ squares }) => squares.map(({ id }) => id));
  const tabStop = focused !== null && ids.includes(focused) ? focused : ids[0];

  const showTip = (text: string, { offsetLeft, offsetTop, offsetHeight }: HTMLElement) =>
    setTip({ text, x: offsetLeft, y: offsetTop + offsetHeight + TIP_GAP });
  const hideTip = () => setTip(null);

  return (
    <div className="report-clusters" onKeyDown={moveSquareFocus}>
      {clusters.map(({ verdict, isJudged, color, label, isLabelHidden, squares }) => (
        <div key={`${verdict} ${isJudged} ${color}`}>
          <span className="report-cluster-count">{squares.length}</span>
          <div className="report-squares">
            {squares.map(({ id, text }) => {
              const shared: SquareProps = {
                className: 'report-square',
                'aria-label': text,
                tabIndex: id === tabStop ? 0 : -1,
                style: color === undefined ? undefined : { background: color },
                'data-verdict': isJudged && color === undefined ? (verdict ?? 'none') : undefined,
                onPointerEnter: ({ currentTarget }) => showTip(text, currentTarget),
                onPointerLeave: hideTip,
                onFocus: ({ currentTarget }) => {
                  setFocused(id);
                  showTip(text, currentTarget);
                },
                onBlur: hideTip,
              };
              const mark = !isJudged && <VerdictMark verdict={verdict} />;
              return onOpen ? (
                <button
                  key={id}
                  type="button"
                  {...shared}
                  onClick={({ shiftKey }) => onOpen(id, shiftKey)}
                >
                  {mark}
                </button>
              ) : (
                <span key={id} role="img" {...shared}>
                  {mark}
                </span>
              );
            })}
          </div>
          {label !== undefined && (
            <span className={isLabelHidden ? 'visually-hidden' : 'report-cluster-label'}>{label}</span>
          )}
        </div>
      ))}
      {tip && <ReportTip {...tip} />}
    </div>
  );
}
