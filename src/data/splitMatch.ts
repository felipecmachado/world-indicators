import { foldText } from '../i18n/foldText';

export interface MatchedText {
  before: string;
  match: string;
  after: string;
}

export function splitMatch(text: string, query: string): MatchedText | null {
  const [word] = foldText(query.trim()).split(/\s+/);
  if (word === '') return null;
  const letters = [...text];
  const starts: number[] = [];
  let folded = '';
  letters.forEach((letter, index) => {
    for (const part of foldText(letter)) {
      folded += part;
      starts.push(index);
    }
  });
  const at = folded.indexOf(word);
  if (at === -1) return null;
  const from = starts[at];
  const to = starts[at + word.length - 1] + 1;
  return {
    before: letters.slice(0, from).join(''),
    match: letters.slice(from, to).join(''),
    after: letters.slice(to).join(''),
  };
}
