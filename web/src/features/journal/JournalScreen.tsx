import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { huntRoute, locations, puzzles } from '@/data/route.config';
import { Texture } from '@/components/Texture';
import { Dock } from '@/components/Dock';

/** A recap log of every stop solved so far — its clue, its blurb, and the answer that cracked it. */
export function JournalScreen() {
  const navigate = useNavigate();
  const solvedLocationIds = useProgressStore((s) => s.solvedLocationIds);

  const entries = locations
    .filter((l) => solvedLocationIds.includes(l.id))
    .map((location) => ({ location, puzzle: puzzles.find((p) => p.id === location.puzzleId) }));

  return (
    <div className="relative flex h-full flex-col bg-parchment-100">
      <Texture />

      <header className="safe-top z-10 flex items-center gap-3 px-4 py-3">
        <button
          onClick={() => navigate('/map')}
          aria-label="Back to map"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50 shadow-card"
        >
          <span className="text-ink-700">←</span>
        </button>
        <h1 className="font-display text-2xl text-ink-900">The Journal</h1>
      </header>

      <main className="z-10 flex-1 space-y-4 overflow-y-auto px-4 pb-28">
        {entries.length === 0 && (
          <p className="mt-10 text-center text-sm italic text-ink-500">
            Nothing solved yet. Every clue you crack gets logged here.
          </p>
        )}

        {entries.map(({ location, puzzle }, i) => (
          <motion.div
            key={location.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-md border border-gold-400/30 bg-parchment-50 p-4 shadow-card"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-lg text-ink-900">{location.name}</h2>
              {location.letterIndex !== undefined && (
                <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-xs uppercase tracking-widest text-gold-600">
                  Elixir letter: {huntRoute.finalAnswer[location.letterIndex]}
                </span>
              )}
            </div>
            <p className="mb-3 text-sm italic text-ink-600">{location.blurb}</p>
            {puzzle && (
              <div className="border-t border-ink-400/20 pt-2 text-sm">
                <p className="text-ink-600">{puzzle.prompt}</p>
                <p className="mt-1 font-display text-base text-oxblood-600">
                  Answer: {Array.isArray(puzzle.answer) ? puzzle.answer.join(' / ') : puzzle.answer}
                </p>
              </div>
            )}
          </motion.div>
        ))}
      </main>

      <Dock />
    </div>
  );
}
