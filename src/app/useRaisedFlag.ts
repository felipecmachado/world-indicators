import { useCallback, useEffect, useState } from 'react';

export interface RaisedFlag {
  isRaised: boolean;
  raise: () => void;
}

export function useRaisedFlag(durationMs: number): RaisedFlag {
  const [raisedAt, setRaisedAt] = useState<number | null>(null);

  useEffect(() => {
    if (raisedAt === null) return;
    const timer = setTimeout(() => setRaisedAt(null), durationMs);
    return () => clearTimeout(timer);
  }, [raisedAt, durationMs]);

  const raise = useCallback(() => setRaisedAt(performance.now()), []);
  return { isRaised: raisedAt !== null, raise };
}
