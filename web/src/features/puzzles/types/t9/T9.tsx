import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import type { PuzzleComponentProps } from '../../registry';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * The decoding itself happens physically on-site — the team stands at the
 * phone booth and works the number out on its real T9 dial pad. All the
 * app needs to do is take the word they landed on, letter by letter,
 * rather than handing them a free-text field.
 */
export function T9({ onSubmit }: PuzzleComponentProps) {
  const [letters, setLetters] = useState<string[]>([]);

  function pressLetter(letter: string) {
    setLetters((prev) => [...prev, letter]);
  }

  function backspace() {
    setLetters((prev) => prev.slice(0, -1));
  }

  return (
    <div className="space-y-6">
      <img src="/assets/puzzles/Phonebooths.png" alt="" className="mx-auto h-20 w-auto object-contain" />

      <div className="flex min-h-[2.75rem] flex-wrap justify-center gap-1.5 border-b-2 border-ink-400/30 pb-3">
        {letters.length === 0 && <p className="text-sm text-ink-400">Spell out what the dial pad gave you.</p>}
        {letters.map((letter, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: -6, scale: 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="font-display text-2xl text-ink-900"
          >
            {letter}
          </motion.span>
        ))}
      </div>

      <div className="mx-auto grid max-w-xs grid-cols-7 gap-1.5">
        {ALPHABET.map((letter) => (
          <motion.button
            key={letter}
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => pressLetter(letter)}
            className="flex h-9 items-center justify-center rounded-sm bg-ink-800 font-display text-sm text-parchment-100 shadow-card"
          >
            {letter}
          </motion.button>
        ))}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={backspace}
          disabled={letters.length === 0}
          aria-label="Backspace"
          className="col-span-2 flex h-9 items-center justify-center rounded-sm bg-ink-700 text-parchment-100 shadow-card disabled:opacity-30"
        >
          ⌫
        </motion.button>
      </div>

      <Button variant="primary" fullWidth disabled={letters.length === 0} onClick={() => onSubmit(letters.join(''))}>
        Submit
      </Button>
    </div>
  );
}
