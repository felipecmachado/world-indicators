const AS_STORED: ImageBitmapOptions = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };

export async function fetchBitmap(file: string): Promise<ImageBitmap | null> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
    return response.ok ? await createImageBitmap(await response.blob(), AS_STORED) : null;
  } catch {
    return null;
  }
}
