import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { huntRoute } from '@/data/route.config';
import { isFinaleReady } from '@/lib/hunt';
import { Texture } from '@/components/Texture';
import { Button } from '@/components/Button';
import { haptics } from '@/lib/haptics';
import { playUnlockChime } from '@/lib/sound';
import { Scrambler } from './Scrambler';

export function FinaleScreen() {
  const navigate = useNavigate();
  const { cleanTileIndexes, collectedLetterIndexes, submitFinale } = useProgressStore();
  const ready = isFinaleReady(cleanTileIndexes.length, collectedLetterIndexes.length);
  const collectedLetters = collectedLetterIndexes.map((i) => huntRoute.finalAnswer[i]);

  async function handleSolved() {
    const result = await submitFinale();
    if (!result.ok) return;
    haptics.unlock();
    playUnlockChime();
    navigate('/ending');
  }

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-6 bg-ink-900 px-6 text-center">
      <Texture />

      <button
        onClick={() => navigate('/map')}
        aria-label="Back to map"
        className="safe-top absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50/90 shadow-card"
      >
        <span className="text-ink-700">←</span>
      </button>

      {ready ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="z-10 w-full max-w-sm space-y-6">
          <h1 className="text-gold-shine-dark font-display text-3xl">Water of Life</h1>
          <p className="text-sm text-parchment-100/70">
            Eight tiles restored. Six letters found. Unscramble them.
          </p>
          <Scrambler letters={collectedLetters} answer={huntRoute.finalAnswer} onSolved={handleSolved} />
        </motion.div>
      ) : (
        <div className="z-10 space-y-4">
          <h1 className="font-display text-2xl text-parchment-50">Not yet.</h1>
          <p className="max-w-xs text-sm text-parchment-100/70">
            {cleanTileIndexes.length}/8 tiles restored, {collectedLetterIndexes.length}/6 letters found. Return once every
            piece is in place.
          </p>
          <Button variant="secondary" onClick={() => navigate('/map')}>
            Back to the map
          </Button>
        </div>
      )}
    </div>
  );
}
