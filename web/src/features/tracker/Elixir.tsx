import { motion } from 'framer-motion';
import { huntRoute } from '@/data/route.config';

/**
 * Screen slot order is intentionally NOT finalAnswer's reading order — each
 * slot here is one letterIndex (0-5, see data/route.config.ts), shown
 * shuffled so the word isn't legible until the finale Scrambler. Indexed
 * rather than keyed by collection order because stops solve in a different
 * random order per team, and "ELIXIR" repeats the letter 'I'.
 */
const VISUAL_SLOT_ORDER = [3, 0, 5, 1, 4, 2];

interface ElixirProps {
  collectedLetterIndexes: number[];
  /** If provided, only the slot that actually just filled animates in — the rest render statically. Used for the per-solve reveal moment. */
  previousLetterIndexes?: number[];
}

export function Elixir({ collectedLetterIndexes, previousLetterIndexes }: ElixirProps) {
  return (
    <div className="flex justify-center gap-2">
      {VISUAL_SLOT_ORDER.map((sourceIndex, slot) => {
        const letter = collectedLetterIndexes.includes(sourceIndex) ? huntRoute.finalAnswer[sourceIndex] : undefined;
        const alreadyHad = previousLetterIndexes?.includes(sourceIndex) ?? false;
        return (
          <motion.div
            key={slot}
            className="relative flex h-14 w-11 items-center justify-center"
            initial={false}
          >
            <img src="/assets/elixir/letter-tile.svg" alt="" className="absolute inset-0 h-full w-full" />
            <motion.span
              key={letter ?? 'empty'}
              initial={previousLetterIndexes && alreadyHad ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative font-display text-2xl text-ink-900"
            >
              {letter ?? ''}
            </motion.span>
          </motion.div>
        );
      })}
    </div>
  );
}
