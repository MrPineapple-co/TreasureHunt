import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { PuzzleComponentProps } from '../../registry';

interface JigsawData {
  image: string;
  gridSize: number;
}

/** Fisher-Yates shuffle that's guaranteed not to already be solved. */
function shuffledOrder(count: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((v, i) => v === i));
  return order;
}

/** Scrambled image tiles the player reorders by tapping two tiles to swap them. */
export function Jigsaw({ puzzle, onSubmit }: PuzzleComponentProps) {
  const { image, gridSize } = puzzle.data as unknown as JigsawData;
  const total = gridSize * gridSize;

  const [order, setOrder] = useState<number[]>(() => shuffledOrder(total));
  const [selected, setSelected] = useState<number | null>(null);

  const solved = order.every((v, i) => v === i);

  useEffect(() => {
    if (solved) onSubmit(Array.isArray(puzzle.answer) ? puzzle.answer[0] : puzzle.answer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  function handleTap(slot: number) {
    if (solved) return;
    if (selected === null) {
      setSelected(slot);
      return;
    }
    if (selected === slot) {
      setSelected(null);
      return;
    }
    setOrder((prev) => {
      const next = [...prev];
      [next[selected], next[slot]] = [next[slot], next[selected]];
      return next;
    });
    setSelected(null);
  }

  return (
    <div className="space-y-3">
      <div
        className="mx-auto grid aspect-square w-full max-w-xs gap-1 overflow-hidden rounded-md shadow-card"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {order.map((originalIndex, slot) => (
          <motion.button
            key={slot}
            type="button"
            onClick={() => handleTap(slot)}
            layout
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative aspect-square"
            style={{
              outline: selected === slot ? '3px solid #d4af5a' : 'none',
              outlineOffset: -3,
            }}
          >
            <div
              className="h-full w-full"
              style={{
                backgroundImage: `url(${image})`,
                backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                backgroundPosition: `${(originalIndex % gridSize) * (100 / (gridSize - 1))}% ${Math.floor(originalIndex / gridSize) * (100 / (gridSize - 1))}%`,
              }}
            />
          </motion.button>
        ))}
      </div>
      <p className="text-center text-sm text-ink-500">Tap two tiles to swap them.</p>
    </div>
  );
}
