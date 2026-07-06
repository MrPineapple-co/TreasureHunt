import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

/** Compare a historic reference photo against what the player sees now (or a single reference), then answer. Tap either image to read fine print full-size. */
export function Photo({ puzzle, onSubmit }: PuzzleComponentProps) {
  const referenceImage = puzzle.data.referenceImage as string | undefined;
  const compareImage = puzzle.data.compareImage as string | undefined;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        {referenceImage && (
          <button type="button" onClick={() => setExpanded(referenceImage)} className={compareImage ? 'flex-1' : 'w-full'}>
            <img src={referenceImage} alt="Reference" className="w-full rounded-md object-contain shadow-card" />
            <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-400">Tap to enlarge</p>
          </button>
        )}
        {compareImage && (
          <button type="button" onClick={() => setExpanded(compareImage)} className="flex-1">
            <img src={compareImage} alt="Now" className="w-full rounded-md object-contain shadow-card" />
            <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-400">Tap to enlarge</p>
          </button>
        )}
      </div>
      <AnswerForm onSubmit={onSubmit} />

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-900/90 p-6"
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={expanded}
              alt=""
              className="max-h-full max-w-full rounded-md object-contain shadow-raised"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
