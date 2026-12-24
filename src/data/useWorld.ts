import { useEffect, useState } from 'react';
import { loadWorld } from './loadWorld';
import type { World } from './types';

export interface WorldState {
  world: World | null;
  hasFailed: boolean;
}

export function useWorld(): WorldState {
  const [state, setState] = useState<WorldState>({ world: null, hasFailed: false });

  useEffect(() => {
    let isActive = true;
    loadWorld().then(
      (world) => isActive && setState({ world, hasFailed: false }),
      () => isActive && setState({ world: null, hasFailed: true }),
    );
    return () => {
      isActive = false;
    };
  }, []);

  return state;
}
