import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readZipEntry } from './zip.mjs';

const DECEMBER_2026 = ((2026 - 1980) << 9) | (12 << 5) | 21;

function makeZip(name, text, method = 8) {
  const content = Buffer.from(text);
  const packed = method === 8 ? deflateRawSync(content) : content;
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(name.length, 26);
  const directory = Buffer.alloc(46);
  directory.writeUInt32LE(0x02014b50, 0);
  directory.writeUInt16LE(method, 10);
  directory.writeUInt16LE(DECEMBER_2026, 14);
  directory.writeUInt32LE(packed.length, 20);
  directory.writeUInt32LE(content.length, 24);
  directory.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(local.length + name.length + packed.length, 16);
  return Buffer.concat([local, Buffer.from(name), packed, directory, Buffer.from(name), end]);
}

describe('readZipEntry', () => {
  it.each([
    ['packed', 8],
    ['stored', 0],
  ])('reads a %s file and the month it was written', (_, method) => {
    const zip = makeZip('INTL.txt', 'Côte d’Ivoire', method);
    expect(readZipEntry(zip, 'INTL.txt', 'EIA')).toEqual({
      text: 'Côte d’Ivoire',
      month: '2026-12',
    });
  });

  it('rejects what is not the expected zip file', () => {
    expect(() => readZipEntry(Buffer.from('<html>denied</html>'), 'INTL.txt', 'EIA')).toThrow(
      'not a zip file',
    );
    expect(() => readZipEntry(makeZip('other.txt', 'x'), 'INTL.txt', 'EIA')).toThrow(
      'no "INTL.txt"',
    );
  });
});
