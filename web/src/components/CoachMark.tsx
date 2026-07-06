import { motion } from 'framer-motion';

interface CoachMarkProps {
  text: string;
  onDismiss: () => void;
}

/** Small, dismissible one-time explainer — tap anywhere on it to dismiss. */
export function CoachMark({ text, onDismiss }: CoachMarkProps) {
  return (
    <motion.button
      type="button"
      onClick={onDismiss}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className="glass-panel fixed inset-x-6 bottom-24 z-40 rounded-md px-4 py-3 text-left shadow-raised"
    >
      <p className="text-sm text-ink-800">{text}</p>
      <p className="mt-1 text-[10px] uppercase tracking-widest text-gold-600">Tap to dismiss</p>
    </motion.button>
  );
}
