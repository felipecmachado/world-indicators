const CSV_FIELD = /("(?:[^"]|"")*"|[^,\r\n]*)(,|\r?\n|$)/g;

export function requireShape(isValid, code, problem) {
  if (!isValid) throw new Error(`${code}: malformed response, ${problem}`);
}

export function parseCsv(text) {
  const lines = [[]];
  for (const [, field, separator] of text.trim().matchAll(CSV_FIELD)) {
    lines.at(-1).push(field.startsWith('"') ? field.slice(1, -1).replaceAll('""', '"') : field);
    if (!separator) break;
    if (separator !== ',') lines.push([]);
  }
  const [header, ...rows] = lines;
  return rows.map((row) => Object.fromEntries(header.map((name, index) => [name, row[index]])));
}
