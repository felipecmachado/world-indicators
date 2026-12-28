import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { requireShape } from './downloads.mjs';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const HEADER_SIZE = 13;
const CHUNK_EXTRA = 12;
const GRAY_8_BIT = [8, 0, 0, 0, 0];
const GRAY_ALPHA_8_BIT = [8, 4, 0, 0, 0];
const WHITE = 255;
const NO_FILTER = 0;

function makeChunk(type, content) {
  const chunk = Buffer.alloc(content.length + CHUNK_EXTRA);
  chunk.writeUInt32BE(content.length, 0);
  chunk.write(type, 4, 'latin1');
  content.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(chunk.subarray(4, 8 + content.length)), 8 + content.length);
  return chunk;
}

function encodePng(samples, lineSize, height, format, width) {
  const header = Buffer.alloc(HEADER_SIZE);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set(format, 8);
  const rows = Buffer.alloc((lineSize + 1) * height);
  for (let y = 0; y < height; y += 1) {
    rows[y * (lineSize + 1)] = NO_FILTER;
    rows.set(samples.subarray(y * lineSize, (y + 1) * lineSize), y * (lineSize + 1) + 1);
  }
  return Buffer.concat([
    SIGNATURE,
    makeChunk('IHDR', header),
    makeChunk('IDAT', deflateSync(rows, { level: 9, memLevel: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

export function encodeGrayPng(pixels, width, height) {
  return encodePng(pixels, width, height, GRAY_8_BIT, width);
}

export function encodeWhitePng(opacities, width, height) {
  const samples = new Uint8Array(2 * opacities.length).fill(WHITE);
  opacities.forEach((opacity, index) => {
    samples[2 * index + 1] = opacity;
  });
  return encodePng(samples, 2 * width, height, GRAY_ALPHA_8_BIT, width);
}

export function decodeGrayPng(png, label) {
  requireShape(png.subarray(0, SIGNATURE.length).equals(SIGNATURE), label, 'not a PNG file');
  const packed = [];
  let width = 0;
  let height = 0;
  for (let offset = SIGNATURE.length; offset < png.length; ) {
    const size = png.readUInt32BE(offset);
    const type = png.toString('latin1', offset + 4, offset + 8);
    const content = png.subarray(offset + 8, offset + 8 + size);
    if (type === 'IHDR') {
      width = content.readUInt32BE(0);
      height = content.readUInt32BE(4);
      requireShape(GRAY_8_BIT.every((value, i) => content[8 + i] === value), label, 'not 8-bit gray');
    }
    if (type === 'IDAT') packed.push(content);
    offset += size + CHUNK_EXTRA;
  }
  const rows = inflateSync(Buffer.concat(packed));
  const pixels = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const start = y * (width + 1);
    requireShape(rows[start] === NO_FILTER, label, `row filter ${rows[start]}`);
    pixels.set(rows.subarray(start + 1, start + 1 + width), y * width);
  }
  return { pixels, width, height };
}
