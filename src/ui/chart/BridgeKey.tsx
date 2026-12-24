import './chart.css';

export interface BridgeKeyProps {
  text: string;
}

export function BridgeKey({ text }: BridgeKeyProps) {
  return (
    <p className="bridge-key">
      <svg width="22" height="6" aria-hidden="true">
        <path className="chart-bridge" d="M2 3H22" />
      </svg>
      {text}
    </p>
  );
}
