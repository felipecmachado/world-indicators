const DATA_URL = `${import.meta.env.BASE_URL}data`;

export async function fetchJson<T>(file: string): Promise<T> {
  const response = await fetch(`${DATA_URL}/${file}`);
  if (!response.ok) throw new Error(`${file} returned HTTP ${response.status}`);
  return response.json();
}
