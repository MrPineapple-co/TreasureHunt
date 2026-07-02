import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import { lettersForDigit, nextLetterForDigit, T9_KEYPAD } from '@/lib/t9';
import type { PuzzleComponentProps } from '../../registry';

const KEYPAD_LAYOUT = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
];

/** Old phone-booth keypad: press a digit repeatedly to cycle its letters, spelling out the decoded word. */
export function T9({ puzzle, onSubmit }: PuzzleComponentProps) {
  const digits = (puzzle.data.digits as string) ?? '';
  const [letters, setLetters] = useState<(string | undefined)[]>(() => Array(digits.length).fill(undefined));
  const [focused, setFocused] = useState(0);

  const complete = letters.every(Boolean);

  function pressDigit(digit: string) {
    if (!T9_KEYPAD[digit]) return; // 1, *, # are inert on this puzzle
    if (digits[focused] !== digit) return; // must match the slot's own digit, like a real handset

    // Deliberately no auto-advance: this slot stays focused so repeated
    // presses keep cycling its letters (G -> H -> I -> G...). Tap another
    // slot to move on — one consistent rule, no special-cased first press.
    setLetters((prev) => {
      const next = [...prev];
      next[focused] = nextLetterForDigit(digit, next[focused]);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-center gap-1.5">
        {digits.split('').map((digit, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setFocused(i)}
            className="flex h-11 w-8 flex-col items-center justify-end border-b-2 pb-1 font-display text-xl"
            style={{ borderColor: i === focused ? '#712c26' : '#7a624866' }}
          >
            <span className="text-ink-900">{letters[i] ?? ''}</span>
            <span className="text-[9px] text-ink-400">{digit}</span>
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-ink-500">Tap a slot to select it, then press its key — press again to cycle to the next letter.</p>

      <div className="mx-auto grid w-56 grid-cols-3 gap-2">
        {KEYPAD_LAYOUT.flat().map((key) => (
          <motion.button
            key={key}
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => pressDigit(key)}
            className="flex h-14 flex-col items-center justify-center rounded-md bg-ink-800 text-parchment-100 shadow-card"
          >
            <span className="font-display text-lg">{key}</span>
            <span className="text-[9px] tracking-widest text-parchment-100/70">{lettersForDigit(key)}</span>
          </motion.button>
        ))}
      </div>

      <Button variant="primary" fullWidth disabled={!complete} onClick={() => onSubmit(letters.join(''))}>
        Submit
      </Button>
    </div>
  );
}
