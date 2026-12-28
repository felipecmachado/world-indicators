import type { World, WorldTopology } from './types';

const DATA_URL = `${import.meta.env.BASE_URL}data`;

async function fetchJson<T>(file: string): Promise<T> {
  const response = await fetch(`${DATA_URL}/${file}`);
  if (!response.ok) throw new Error(`${file} returned HTTP ${response.status}`);
  return response.json();
}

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
