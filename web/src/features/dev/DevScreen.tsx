import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { locations, puzzles } from '@/data/route.config';
import { useProgressStore } from '@/store/progressStore';

function DevButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="rounded-sm border border-ink-400/40 bg-parchment-100 px-3 py-1.5 text-sm text-ink-800 shadow-card active:opacity-70"
    >
      {children}
    </button>
  );
}

/**
 * Dev-only puzzle/screen jump list — never shown in a production build
 * (guarded by import.meta.env.DEV, which Vite strips along with this
 * whole route at build time). Lets you open any puzzle directly instead
 * of solving the chain in order, plus a few state shortcuts for testing
 * the trackers/finale without playing the whole hunt.
 */
export function DevScreen() {
  const navigate = useNavigate();
  const progress = useProgressStore();

  async function fillEverythingButFinale() {
    for (const location of locations) {
      if (location.id === 'spa') continue;
      await progress.solveLocation(location.id);
    }
  }

  return (
    <div className="h-full overflow-y-auto bg-parchment-100 p-4 pb-16">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl text-oxblood-600">Dev Test Mode</h1>
        <button onClick={() => navigate('/map')} className="text-sm underline">
          Back to app
        </button>
      </div>

      <section className="mb-6 space-y-2 rounded-md border border-ink-400/30 bg-parchment-50 p-3">
        <h2 className="font-display text-lg text-ink-900">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <DevButton onClick={() => progress.reset()}>Reset progress</DevButton>
          <DevButton onClick={fillEverythingButFinale}>Solve all 8 stops (ready for finale)</DevButton>
          <DevButton onClick={() => navigate('/onboarding')}>Onboarding</DevButton>
          <DevButton onClick={() => navigate('/map')}>Map</DevButton>
          <DevButton onClick={() => navigate('/tracker/mosaic')}>Mosaic</DevButton>
          <DevButton onClick={() => navigate('/tracker/elixir')}>Elixir</DevButton>
          <DevButton onClick={() => navigate('/finale')}>Finale</DevButton>
          <DevButton onClick={() => navigate('/ending')}>Ending</DevButton>
        </div>
      </section>

      <section className="mb-6 rounded-md border border-ink-400/30 bg-parchment-50 p-3 text-sm">
        <h2 className="mb-2 font-display text-lg text-ink-900">Current state</h2>
        <p>Team: {progress.teamName ?? '—'} ({progress.sealId ?? 'no seal'})</p>
        <p>Solved: {progress.solvedLocationIds.join(', ') || 'none'}</p>
        <p>Clean tiles: {progress.cleanTileIndexes.length}/8</p>
        <p>Letters: {progress.collectedLetters.join('') || 'none'}</p>
        <p>Finale complete: {String(progress.finaleComplete)}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg text-ink-900">Jump to a puzzle</h2>
        {locations.map((location) => {
          const puzzle = puzzles.find((p) => p.id === location.puzzleId);
          const solved = progress.solvedLocationIds.includes(location.id);
          return (
            <div
              key={location.id}
              className="flex items-center justify-between gap-3 rounded-md border border-ink-400/20 bg-parchment-50 p-3"
            >
              <div>
                <p className="font-display text-base text-ink-900">
                  {location.name} {solved && <span className="text-xs text-gold-600">(solved)</span>}
                </p>
                <p className="text-xs text-ink-500">
                  type: {puzzle?.type ?? '—'} · answer: {puzzle?.answer ?? '—'} · tile {location.tileIndex} · letter{' '}
                  {location.letter ?? '—'}
                </p>
              </div>
              <DevButton onClick={() => navigate(location.id === 'spa' ? '/finale' : `/puzzle/${location.id}`)}>
                Open
              </DevButton>
            </div>
          );
        })}
      </section>
    </div>
  );
}
