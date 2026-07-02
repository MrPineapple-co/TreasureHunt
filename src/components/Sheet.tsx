import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Floating frosted-glass bottom sheet used for location details, hints, etc. */
export function Sheet({ open, onClose, children }: SheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(28, 19, 11, 0.45)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            className="glass-panel safe-bottom fixed inset-x-0 bottom-0 z-50 rounded-t-xl shadow-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120) onClose();
            }}
          >
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-ink-400/40" />
            <div className="px-6 pb-6 pt-4">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
