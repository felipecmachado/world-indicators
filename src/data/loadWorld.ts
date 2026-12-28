import { fetchJson } from './fetchJson';
import type { WaterLineTiles, World, WorldTopology } from './types';

async function fetchWorld(): Promise<World> {
  const [topology, waterLines] = await Promise.all([
    fetchJson<WorldTopology>('world.topo.json'),
    fetchJson<WaterLineTiles[]>('water-lines.json'),
  ]);
  return { topology, waterLines };
}

let pending: Promise<World> | null = null;

export function loadWorld(): Promise<World> {
  pending ??= fetchWorld().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}
