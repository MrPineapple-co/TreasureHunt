import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface RewardCardProps {
  title: string;
  body: string;
  image?: string;
}

/** One-shot themed "ticket" card — the tramway/gallery rewards. Tap the image to see it full-size. */
export function RewardCard({ title, body, image }: RewardCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="mx-auto max-w-xs space-y-2 rounded-md border border-gold-400/40 bg-parchment-50 p-4 text-center shadow-card"
      >
        {image && (
          <button type="button" onClick={() => setExpanded(true)} className="mx-auto block">
            <img src={image} alt="" className="mx-auto h-48 w-auto rounded-sm object-contain shadow-card" />
            <p className="mt-1 text-[10px] uppercase tracking-widest text-ink-400">Tap to enlarge</p>
          </button>
        )}
        <p className="font-display text-lg text-ink-900">{title}</p>
        <p className="text-sm text-ink-600">{body}</p>
      </motion.div>

      <AnimatePresence>
        {expanded && image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-900/90 p-6"
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={image}
              alt=""
              className="max-h-full max-w-full rounded-md object-contain shadow-raised"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
