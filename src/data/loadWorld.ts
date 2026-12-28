import { fetchJson } from './fetchJson';
import type { World, WorldTopology } from './types';

async function fetchWorld(): Promise<World> {
  return { topology: await fetchJson<WorldTopology>('world.topo.json') };
}

let pending: Promise<World> | null = null;

export function loadWorld(): Promise<World> {
  pending ??= fetchWorld().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}
