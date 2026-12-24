const TILE_SIZE = 50;
const POINTS_PER_PIECE = 48;
const SHARED_POINTS = 2;
const ROUNDING = 100;

const round = ([x, y]) => [Math.round(x * ROUNDING), Math.round(y * ROUNDING)];
const middleOf = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
const write = ([x, y]) => `${x / ROUNDING},${y / ROUNDING}`;
const writeStep = (from, to) => write([to[0] - from[0], to[1] - from[1]]);

function writeSmoothPath(line) {
  const middles = line.slice(1).map((point, i) => round(middleOf(line[i], point)));
  const curves = middles.slice(1).map((middle, i) => {
    const control = round(line[i + 1]);
    return `${writeStep(middles[i], control)} ${writeStep(middles[i], middle)}`;
  });
  return `M${write(middles[0])}q${curves.join(' ')}`;
}

function cutIntoPieces(line) {
  const pieces = [];
  for (let start = 0; start < line.length - SHARED_POINTS; start += POINTS_PER_PIECE) {
    pieces.push(line.slice(start, start + POINTS_PER_PIECE + SHARED_POINTS));
  }
  return pieces;
}

export function buildPathTiles(lines) {
  const tiles = new Map();
  for (const piece of lines.flatMap(cutIntoPieces)) {
    const [x, y] = piece[0];
    const key = `${Math.floor(x / TILE_SIZE)}:${Math.floor(y / TILE_SIZE)}`;
    tiles.set(key, (tiles.get(key) ?? '') + writeSmoothPath(piece));
  }
  return [...tiles.values()];
}
