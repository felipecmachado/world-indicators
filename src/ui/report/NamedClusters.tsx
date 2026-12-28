import { VerdictMark } from '../place/VerdictMark';
import type { CountryCluster } from './countryClusters';
import type { OpenSquare } from './VerdictSquares';

export interface NamedClustersProps {
  clusters: readonly CountryCluster[];
  onOpen: OpenSquare;
}

export function NamedClusters({ clusters, onOpen }: NamedClustersProps) {
  return (
    <div className="named-clusters">
      {clusters.map(({ verdict, isJudged, color, label, squares }) => (
        <section key={label} aria-label={label}>
          <p className="named-cluster-head">
            <span className="report-cluster-count">{squares.length}</span>
            {verdict && <VerdictMark verdict={verdict} />}
            {label}
          </p>
          <ul>
            {squares.map(({ id, name, value }) => (
              <li key={id}>
                <button type="button" onClick={({ shiftKey }) => onOpen(id, shiftKey)}>
                  {isJudged && (
                    <span
                      className="report-square"
                      style={color === undefined ? undefined : { background: color }}
                      data-verdict={color === undefined ? (verdict ?? 'none') : undefined}
                    />
                  )}
                  <span>{name}</span>
                  <span className="named-value">{value}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
