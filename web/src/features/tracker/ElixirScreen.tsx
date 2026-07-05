import { useNavigate } from 'react-router-dom';
import { useProgressStore } from '@/store/progressStore';
import { Texture } from '@/components/Texture';
import { Dock } from '@/components/Dock';
import { Elixir } from './Elixir';

export function ElixirScreen() {
  const navigate = useNavigate();
  const collectedLetterIndexes = useProgressStore((s) => s.collectedLetterIndexes);
  const complete = collectedLetterIndexes.length === 6;

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-6 bg-parchment-100 px-6">
      <Texture />

      <button
        onClick={() => navigate('/map')}
        aria-label="Back to map"
        className="safe-top absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50 shadow-card"
      >
        <span className="text-ink-700">←</span>
      </button>

      <h1 className="z-10 font-display text-2xl text-ink-900">Water of Life</h1>
      <p className="z-10 text-center text-sm text-ink-500">
        {complete ? 'All six letters found. Something is ready to be unscrambled.' : `${collectedLetterIndexes.length} of 6 letters found.`}
      </p>

      <div className="z-10">
        <Elixir collectedLetterIndexes={collectedLetterIndexes} />
      </div>

      <Dock />
    </div>
  );
}
