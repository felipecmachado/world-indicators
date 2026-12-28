export function blurLines(values, length, count, stride, step, radius) {
  const window = 2 * radius + 1;
  const line = new Float32Array(length);
  for (let index = 0; index < count; index += 1) {
    const at = (position) => index * step + Math.min(length - 1, Math.max(0, position)) * stride;
    let sum = 0;
    for (let offset = -radius; offset <= radius; offset += 1) sum += values[at(offset)];
    for (let position = 0; position < length; position += 1) {
      line[position] = sum / window;
      sum += values[at(position + radius + 1)] - values[at(position - radius)];
    }
    for (let position = 0; position < length; position += 1) values[at(position)] = line[position];
  }
}
