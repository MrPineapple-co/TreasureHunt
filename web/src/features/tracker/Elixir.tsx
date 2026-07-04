import { motion } from 'framer-motion';

/**
 * Screen slot order is intentionally NOT the finalAnswer's reading order —
 * letters are earned in "ELIXIR" order (see data/route.config.ts) but shown
 * shuffled here so the word isn't legible until the finale Scrambler.
 */
const VISUAL_SLOT_ORDER = [3, 0, 5, 1, 4, 2];

interface ElixirProps {
  collectedLetters: string[];
}

export function Elixir({ collectedLetters }: ElixirProps) {
  return (
    <div className="flex justify-center gap-2">
      {VISUAL_SLOT_ORDER.map((sourceIndex, slot) => {
        const letter = collectedLetters[sourceIndex];
        return (
          <motion.div
            key={slot}
            className="relative flex h-14 w-11 items-center justify-center"
            initial={false}
          >
            <img src="/assets/elixir/letter-tile.svg" alt="" className="absolute inset-0 h-full w-full" />
            <motion.span
              key={letter ?? 'empty'}
              initial={{ opacity: 0, scale: 0.6 }}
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
