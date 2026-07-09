import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import type { PuzzleComponentProps } from '../../registry';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * The decoding itself happens physically on-site — the team dials the
 * number shown below (puzzle.data.digits) on the booth's real T9 dial pad
 * and works out the word by cycling through each digit's letters on the
 * actual handset. All the app needs to do is take the word they landed on,
 * letter by letter, rather than handing them a free-text field.
 */
export function T9({ puzzle, onSubmit }: PuzzleComponentProps) {
  const digits = (puzzle.data.digits as string | undefined)?.trim();
  const digitGroups = digits ? digits.split(/\s+/) : [];
  const [letters, setLetters] = useState<string[]>([]);

  function pressLetter(letter: string) {
    setLetters((prev) => [...prev, letter]);
  }

  function backspace() {
    setLetters((prev) => prev.slice(0, -1));
  }

  return (
    <div className="space-y-6">
      <svg
        viewBox="0 0 24 24"
        width={48}
        height={48}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mx-auto text-ink-700"
      >
        <rect x="7" y="2.5" width="10" height="19" rx="1.5" />
        <path d="M9.5 6h5M9.5 9h5M9.5 12h2M12.8 12h1.7" />
        <circle cx="12" cy="17.2" r="1.4" />
      </svg>

      {digitGroups.length > 0 && (
        <p className="text-center font-display text-lg tracking-[0.3em] text-ink-700">{digitGroups.join('  ')}</p>
      )}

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
