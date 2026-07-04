const COMBINING_MARKS = /[̀-ͯ]/g;
const LEADING_ARTICLE = /^(the|a)(?=[a-z0-9])/;

/** Case/space/punctuation-insensitive compare used by every puzzle type; ignores a leading "the"/"a". */
export function normalizeAnswer(value: string): string {
  const stripped = value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(COMBINING_MARKS, '')
    .replace(/[^a-z0-9]/g, '');
  return stripped.replace(LEADING_ARTICLE, '');
}

export function isCorrectAnswer(input: string, expected: string): boolean {
  return normalizeAnswer(input) === normalizeAnswer(expected);
}
