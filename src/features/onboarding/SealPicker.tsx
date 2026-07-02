import { motion } from 'framer-motion';
import { sealOptions } from './seals';

interface SealPickerProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SealPicker({ selectedId, onSelect }: SealPickerProps) {
  return (
    <div className="flex justify-center gap-4">
      {sealOptions.map((seal) => {
        const selected = seal.id === selectedId;
        return (
          <motion.button
            key={seal.id}
            type="button"
            onClick={() => onSelect(seal.id)}
            whileTap={{ scale: 0.92 }}
            animate={{ scale: selected ? 1.12 : 1, y: selected ? -4 : 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="flex flex-col items-center gap-2"
            aria-pressed={selected}
            aria-label={seal.label}
          >
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full shadow-seal"
              style={{
                background: `radial-gradient(circle at 35% 30%, ${seal.color}dd, ${seal.color})`,
                outline: selected ? '2px solid #d4af5a' : '2px solid transparent',
                outlineOffset: 2,
              }}
            >
              <svg viewBox="0 0 100 100" width={28} height={28}>
                <path
                  d="M50 10c0 0 -32 14 -32 46 0 20 14 34 32 34s32-14 32-34c0-32-32-46-32-46Z"
                  fill="none"
                  stroke="#f8f1e2"
                  strokeWidth={4}
                />
              </svg>
            </span>
            <span className="text-xs text-ink-600">{seal.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
