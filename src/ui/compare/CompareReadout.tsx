import type { CSSProperties } from 'react';
import { useMessages } from '../../i18n';
import { getPeriodLabel, type Period } from '../../indicators';
import type { ChartArea } from '../chart/chartScale';
import type { YearFigure } from './yearFigures';

export interface CompareReadoutProps {
  period: Period;
  figures: readonly YearFigure[];
  x: number;
  area: ChartArea;
  width: number;
  emphasised: string | null;
}

interface ReadoutStyle extends CSSProperties {
  '--readout-rows': number;
}

const ROW_HEIGHT = 20;
const FRAME_HEIGHT = 40;
const OFFSET = 14;
const TOP = 26;

export function CompareReadout(props: CompareReadoutProps) {
  const { period, figures, x, area, width, emphasised } = props;
  const messages = useMessages();
  const { left, right, bottom } = area;
  const rowsThatFit = Math.max(1, Math.floor((bottom - FRAME_HEIGHT) / ROW_HEIGHT));
  const columns = Math.ceil(figures.length / rowsThatFit);
  const isOnLeftHalf = x < (left + right) / 2;
  const rows = Math.ceil(figures.length / columns);
  const style: ReadoutStyle = {
    '--readout-rows': rows,
    top: Math.max(0, Math.min(TOP, bottom - FRAME_HEIGHT - rows * ROW_HEIGHT)),
    left: isOnLeftHalf ? x + OFFSET : undefined,
    right: isOnLeftHalf ? undefined : width - x + OFFSET,
  };

  return (
    <div className="compare-readout" style={style} aria-hidden="true">
      <strong>{getPeriodLabel(messages, period)}</strong>
      <ul>
        {figures.map(({ iso3, name, color, text }) => (
          <li key={iso3} data-emphasised={iso3 === emphasised}>
            {color !== null && (
              <span className="compare-readout-key" style={{ background: color }} />
            )}
            <span className="compare-readout-name">{name}</span>
            {text === null ? <em>{messages.noFigure}</em> : <b>{text}</b>}
          </li>
        ))}
      </ul>
    </div>
  );
}
