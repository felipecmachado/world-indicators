import { StatusRows, type StatusRowsProps } from './StatusRows';

export type StatusTableProps = Omit<StatusRowsProps, 'notes'>;

export function StatusTable(props: StatusTableProps) {
  return (
    <section className="sheet-section">
      <h3 className="small-caps">{props.title}</h3>
      <StatusRows {...props} />
    </section>
  );
}
