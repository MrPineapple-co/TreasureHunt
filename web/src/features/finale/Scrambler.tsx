import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import { isCorrectAnswer } from '@/lib/answer';

interface ScramblerProps {
  letters: string[]; // the raw pool of letters to unscramble, e.g. ['E','L','I','X','I','R']
  answer: string; // huntRoute.finalAnswer
  onSolved: () => void;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (arr.join('') === items.join(''));
  return arr;
}

export function Scrambler({ letters, answer, onSolved }: ScramblerProps) {
  const bank = useMemo(() => shuffle(letters), [letters]);
  const [usedIndexes, setUsedIndexes] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);

  const built = usedIndexes.map((i) => bank[i]).join('');

  function tapBankLetter(index: number) {
    if (usedIndexes.includes(index)) return;
    setUsedIndexes((prev) => [...prev, index]);
  }

  function tapBuiltLetter(position: number) {
    setUsedIndexes((prev) => prev.filter((_, i) => i !== position));
  }

  function submit() {
    if (isCorrectAnswer(built, answer)) {
      onSolved();
    } else {
      setWrong(true);
      setTimeout(() => setWrong(false), 500);
    }
  }

  return (
    <div className="space-y-8">
      <motion.div
        animate={wrong ? { x: [0, -10, 10, -8, 8, 0] } : {}}
        className="flex min-h-[3.5rem] flex-wrap justify-center gap-2"
      >
        {usedIndexes.length === 0 && <p className="text-sm text-ink-400">Tap letters below to spell the word.</p>}
        {usedIndexes.map((bankIndex, position) => (
          <button
            key={position}
            onClick={() => tapBuiltLetter(position)}
            className="flex h-12 w-10 items-center justify-center rounded-md border-2 border-oxblood-600 bg-parchment-50 font-display text-xl text-ink-900 shadow-card"
          >
            {bank[bankIndex]}
          </button>
        ))}
      </motion.div>

      <div className="flex flex-wrap justify-center gap-2">
        {bank.map((letter, index) => {
          const used = usedIndexes.includes(index);
          return (
            <motion.button
              key={index}
              type="button"
              whileTap={used ? undefined : { scale: 0.9 }}
              onClick={() => tapBankLetter(index)}
              disabled={used}
              className="flex h-12 w-10 items-center justify-center rounded-md bg-ink-800 font-display text-xl text-parchment-100 shadow-card disabled:opacity-20"
            >
              {letter}
            </motion.button>
          );
        })}
      </div>

      <Button variant="primary" fullWidth disabled={built.length !== letters.length} onClick={submit}>
        Reveal the Truth
      </Button>
    </div>
  );
}
