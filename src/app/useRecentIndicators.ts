import { useState } from 'react';
import type { IndicatorId } from '../indicators';
import { addRecentId, readRecentIds, saveRecentIds } from './recentIndicators';

export interface RecentIndicators {
  recentIds: readonly IndicatorId[];
  addRecent: (id: IndicatorId) => void;
}

export function useRecentIndicators(): RecentIndicators {
  const [recentIds, setRecentIds] = useState<readonly IndicatorId[]>(readRecentIds);

  const addRecent = (id: IndicatorId) => {
    const ids = addRecentId(recentIds, id);
    setRecentIds(ids);
    saveRecentIds(ids);
  };

  return { recentIds, addRecent };
}
