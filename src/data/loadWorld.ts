import type { WaterLineTiles, World, WorldTopology } from './types';

const DATA_URL = `${import.meta.env.BASE_URL}data`;

async function fetchJson<T>(file: string): Promise<T> {
  const response = await fetch(`${DATA_URL}/${file}`);
  if (!response.ok) throw new Error(`${file} returned HTTP ${response.status}`);
  return response.json();
}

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
