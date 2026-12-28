import { inflateRawSync } from 'node:zlib';
import { requireShape } from './downloads.mjs';

const END_RECORD = 0x06054b50;
const END_RECORD_SIZE = 22;
const DIRECTORY_ENTRY = 0x02014b50;
const DIRECTORY_ENTRY_SIZE = 46;
const LOCAL_HEADER_SIZE = 30;
const STORED = 0;
const DEFLATED = 8;

function readMonth(dosDate) {
  const year = 1980 + (dosDate >> 9);
  const month = (dosDate >> 5) & 0b1111;
  return `${year}-${String(month).padStart(2, '0')}`;
}

function listEntries(zip, label) {
  let end = zip.length - END_RECORD_SIZE;
  while (end >= 0 && zip.readUInt32LE(end) !== END_RECORD) end -= 1;
  requireShape(end >= 0, label, 'not a zip file');
  const entries = [];
  let offset = zip.readUInt32LE(end + 16);
  for (let left = zip.readUInt16LE(end + 10); left > 0; left -= 1) {
    requireShape(zip.readUInt32LE(offset) === DIRECTORY_ENTRY, label, 'broken zip directory');
    const nameEnd = offset + DIRECTORY_ENTRY_SIZE + zip.readUInt16LE(offset + 28);
    entries.push({
      name: zip.toString('utf8', offset + DIRECTORY_ENTRY_SIZE, nameEnd),
      method: zip.readUInt16LE(offset + 10),
      month: readMonth(zip.readUInt16LE(offset + 14)),
      packedSize: zip.readUInt32LE(offset + 20),
      size: zip.readUInt32LE(offset + 24),
      headerOffset: zip.readUInt32LE(offset + 42),
    });
    offset = nameEnd + zip.readUInt16LE(offset + 30) + zip.readUInt16LE(offset + 32);
  }
  return entries;
}

export function readZipContent(zip, name, label) {
  const entry = listEntries(zip, label).find((other) => other.name === name);
  requireShape(entry !== undefined, label, `no "${name}" in the zip file`);
  const { method, month, packedSize, size, headerOffset } = entry;
  requireShape(method === STORED || method === DEFLATED, label, `zip method ${method}`);
  const nameSize = zip.readUInt16LE(headerOffset + 26);
  const start = headerOffset + LOCAL_HEADER_SIZE + nameSize + zip.readUInt16LE(headerOffset + 28);
  const packed = zip.subarray(start, start + packedSize);
  const content = method === STORED ? packed : inflateRawSync(packed);
  requireShape(content.length === size, label, `"${name}" is incomplete`);
  return { content, month };
}

export function readZipEntry(zip, name, label) {
  const { content, month } = readZipContent(zip, name, label);
  return { text: content.toString('utf8'), month };
}
