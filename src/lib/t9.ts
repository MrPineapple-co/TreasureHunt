/** Standard phone T9 keypad mapping, key digit -> its letters in press order. */
export const T9_KEYPAD: Record<string, string> = {
  '2': 'ABC',
  '3': 'DEF',
  '4': 'GHI',
  '5': 'JKL',
  '6': 'MNO',
  '7': 'PQRS',
  '8': 'TUV',
  '9': 'WXYZ',
};

/** All letters a given digit could represent, for the keypad-letters hint. */
export function lettersForDigit(digit: string): string {
  return T9_KEYPAD[digit] ?? '';
}

/** Cycles a digit's letters forward: pressing '4' repeatedly gives G, H, I, G, ... */
export function nextLetterForDigit(digit: string, currentLetter: string | undefined): string {
  const letters = lettersForDigit(digit);
  if (!letters) return '';
  if (!currentLetter) return letters[0];
  const index = letters.indexOf(currentLetter);
  return letters[(index + 1) % letters.length];
}
