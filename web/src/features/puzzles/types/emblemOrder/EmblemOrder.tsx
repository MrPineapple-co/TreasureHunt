import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import { AnswerForm } from '../shared/AnswerForm';
import { isCorrectAnswer } from '@/lib/answer';
import type { PuzzleComponentProps } from '../../registry';

interface Emblem {
  id: string;
  label: string;
  image: string;
}

interface EmblemOrderData {
  emblems: Emblem[];
  correctOrder: string[];
  lionCount: string;
  englandNoLionsImage: string;
  englandLionsImage: string;
}

/** Fisher-Yates shuffle that's guaranteed not to already be in the correct order. */
function shuffledIds(emblems: Emblem[]): string[] {
  const ids = emblems.map((e) => e.id);
  do {
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
  } while (ids.every((id, i) => id === emblems[i].id));
  return ids;
}

/**
 * Two-step on-site puzzle: (1) arrange the three crests into the order they
 * hang, (2) count the lions on the England crest — the correct count
 * cross-fades that crest from the lions-removed version to the real one as
 * the reveal. Handles both steps internally (like Jigsaw/Clock/T9) and only
 * calls onSubmit once, since PuzzleHost's generic followUpQuestion flow has
 * nowhere to hang the mid-flow crossfade.
 */
export function EmblemOrder({ puzzle, onSubmit }: PuzzleComponentProps) {
  const { emblems, correctOrder, lionCount, englandNoLionsImage, englandLionsImage } = puzzle.data as unknown as EmblemOrderData;

  const [order, setOrder] = useState<string[]>(() => shuffledIds(emblems));
  const [selected, setSelected] = useState<string | null>(null);
  const [ordered, setOrdered] = useState(false);
  const [orderWrong, setOrderWrong] = useState(false);
  const [countWrong, setCountWrong] = useState(false);
  const [revealed, setRevealed] = useState(false);

  function byId(id: string) {
    return emblems.find((e) => e.id === id)!;
  }

  function handleTap(id: string) {
    if (ordered) return;
    if (selected === null) {
      setSelected(id);
      return;
    }
    if (selected === id) {
      setSelected(null);
      return;
    }
    setOrder((prev) => {
      const next = [...prev];
      const ai = next.indexOf(selected);
      const bi = next.indexOf(id);
      [next[ai], next[bi]] = [next[bi], next[ai]];
      return next;
    });
    setSelected(null);
  }

  function confirmOrder() {
    if (order.every((id, i) => id === correctOrder[i])) {
      setOrdered(true);
    } else {
      setOrderWrong(true);
      setTimeout(() => setOrderWrong(false), 500);
    }
  }

  function handleCountSubmit(value: string) {
    if (isCorrectAnswer(value, lionCount)) {
      setRevealed(true);
      setTimeout(() => onSubmit(Array.isArray(puzzle.answer) ? puzzle.answer[0] : puzzle.answer), 1100);
    } else {
      setCountWrong(true);
      setTimeout(() => setCountWrong(false), 500);
    }
  }

  if (!ordered) {
    return (
      <div className="space-y-3">
        <div className="flex justify-center gap-2">
          {order.map((id) => {
            const emblem = byId(id);
            return (
              <motion.button
                key={id}
                type="button"
                onClick={() => handleTap(id)}
                layout
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="w-[30%] max-w-[130px] flex-shrink-0 overflow-hidden rounded-md shadow-card"
                style={{ outline: selected === id ? '3px solid #d4af5a' : 'none', outlineOffset: -3 }}
              >
                <img src={emblem.image} alt={emblem.label} className="aspect-square w-full object-cover" />
              </motion.button>
            );
          })}
        </div>
        <p className="text-center text-sm text-ink-500">Tap two crests to swap them into the order they hang.</p>
        {orderWrong && <p className="text-center text-sm text-oxblood-600">Not quite that order. Try again.</p>}
        <Button variant="primary" fullWidth onClick={confirmOrder}>
          Confirm order
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-center">
      <div className="relative mx-auto h-56 w-56 max-w-full overflow-hidden rounded-md shadow-card">
        <img src={englandNoLionsImage} alt="England crest" className="absolute inset-0 h-full w-full object-cover" />
        <motion.img
          src={englandLionsImage}
          alt="England crest, lions restored"
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: 1 }}
        />
      </div>
      {!revealed ? (
        <>
          <p className="text-sm text-ink-500">How many lions are on the England crest?</p>
          <AnswerForm onSubmit={handleCountSubmit} placeholder="Number of lions" />
          {countWrong && <p className="text-center text-sm text-oxblood-600">Not quite. Try again.</p>}
        </>
      ) : (
        <p className="text-sm text-gold-600">The lions were never gone.</p>
      )}
    </div>
  );
}
