function listCrossings(rings, y) {
  const crossings = [];
  for (const ring of rings) {
    for (let index = 1; index < ring.length; index += 1) {
      const [fromX, fromY] = ring[index - 1];
      const [toX, toY] = ring[index];
      if (fromY > y !== toY > y) {
        crossings.push(fromX + ((toX - fromX) * (y - fromY)) / (toY - fromY));
      }
    }
  }
  return crossings.sort((a, b) => a - b);
}

export function polygonsOf({ type, coordinates }) {
  return type === 'Polygon' ? [coordinates] : coordinates;
}

export function listCountryPixels(geometry, columns, pixelsPerUnit) {
  const pixels = [];
  const toPixel = (position) => position * pixelsPerUnit - 0.5;
  for (const rings of polygonsOf(geometry)) {
    const ys = rings[0].map(([, y]) => y);
    const last = Math.floor(toPixel(Math.max(...ys)));
    for (let row = Math.ceil(toPixel(Math.min(...ys))); row <= last; row += 1) {
      const crossings = listCrossings(rings, (row + 0.5) / pixelsPerUnit);
      for (let pair = 0; pair + 1 < crossings.length; pair += 2) {
        const end = Math.floor(toPixel(crossings[pair + 1]));
        for (let column = Math.ceil(toPixel(crossings[pair])); column <= end; column += 1) {
          pixels.push(row * columns + column);
        }
      }
    }
  }
  return pixels;
}
