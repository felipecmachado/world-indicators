export interface ReportTipProps {
  text: string;
  x: number;
  y?: number;
}

export function ReportTip({ text, x, y }: ReportTipProps) {
  return (
    <div className="report-tip" style={{ top: y }} aria-hidden="true">
      <span style={{ flexBasis: x }} />
      <b>{text}</b>
    </div>
  );
}
