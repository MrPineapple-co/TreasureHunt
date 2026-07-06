import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminGate } from '@/components/AdminGate';
import { huntRoute, locations, puzzles } from '@/data/route.config';
import { useProgressStore } from '@/store/progressStore';
import { getDevBypassGeofence, setDevBypassGeofence } from '@/lib/devFlags';
import { clearSeen } from '@/lib/seenFlags';

/** puzzle.answer can be a single string or a list of accepted variants — pick/display accordingly. */
function firstOf(answer: string | string[]): string {
  return Array.isArray(answer) ? answer[0] : answer;
}
function displayOf(answer: string | string[]): string {
  return Array.isArray(answer) ? answer.join(' / ') : answer;
}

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
 * Test/organizer screen — not linked from anywhere in the player-facing UI,
 * gated behind the same ADMIN_KEY as /monitor so only the organizer can reach
 * it in production (e.g. to run one stop end-to-end via the geofence bypass
 * without being on-site). Progress is server-owned, so "solve all" submits
 * real answers for whatever the server says is the team's current stop (one
 * at a time, in the team's own random order) rather than looping the config
 * in file order.
 */
export function DevScreen() {
  return <AdminGate title="Dev Test Mode">{() => <DevPanel />}</AdminGate>;
}

function DevPanel() {
  const navigate = useNavigate();
  const progress = useProgressStore();
  const [bypassGeofence, setBypassGeofence] = useState(getDevBypassGeofence());

  function toggleBypassGeofence() {
    const next = !bypassGeofence;
    setDevBypassGeofence(next);
    setBypassGeofence(next);
  }

  const [joining, setJoining] = useState(false);
  async function joinDevTeam() {
    const name = prompt('Your name for testing:', 'Tester') ?? '';
    if (!name.trim()) return;
    setJoining(true);
    const result = await useProgressStore.getState().joinTeam('Dev Team', '0000', name);
    setJoining(false);
    if (!result.ok) alert(`Could not join Dev Team: ${result.error}. Ask the organizer to create it from /monitor first.`);
  }

  async function solveCurrentStop() {
    const { currentStopId, submitAnswer } = useProgressStore.getState();
    if (!currentStopId || currentStopId === 'spa') return false;
    const location = locations.find((l) => l.id === currentStopId);
    const puzzle = location && puzzles.find((p) => p.id === location.puzzleId);
    if (!location || !puzzle) return false;
    const followUp = puzzle.followUpQuestion ? firstOf(puzzle.followUpQuestion.answer) : undefined;
    const result = await submitAnswer(currentStopId, firstOf(puzzle.answer), followUp);
    return result.ok;
  }

  async function fillEverythingButFinale() {
    // 7 field stops + the gallery = 8 answer submissions before the spa unlocks.
    for (let i = 0; i < 8; i++) {
      const ok = await solveCurrentStop();
      if (!ok) break;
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

      {!progress.teamId && (
        <div className="mb-4 rounded-md border border-ink-400/30 bg-parchment-50 p-3 text-sm text-ink-600">
          <p className="mb-2">
            No team yet. Dev Team is hidden from onboarding's join list on purpose — join it directly here instead.
          </p>
          <DevButton onClick={joinDevTeam}>{joining ? 'Joining…' : 'Join Dev Team'}</DevButton>
        </div>
      )}

      <section className="mb-6 space-y-2 rounded-md border border-ink-400/30 bg-parchment-50 p-3">
        <h2 className="font-display text-lg text-ink-900">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <DevButton onClick={() => progress.reset()}>Forget this device's team (local only)</DevButton>
          <DevButton onClick={joinDevTeam}>{joining ? 'Joining…' : 'Join Dev Team'}</DevButton>
          <DevButton onClick={fillEverythingButFinale}>Solve current stop repeatedly (ready for finale)</DevButton>
          <DevButton
            onClick={async () => {
              if (!confirm("Reset this team's progress? Un-solves every stop so you can replay any puzzle. Cannot be undone."))
                return;
              await progress.resetProgress();
            }}
          >
            Reset progress (replay any puzzle)
          </DevButton>
          <DevButton onClick={toggleBypassGeofence}>
            {bypassGeofence ? 'Geofence bypass: ON' : 'Geofence bypass: off'}
          </DevButton>
          <DevButton
            onClick={() => {
              clearSeen('intro');
              navigate('/intro');
            }}
          >
            Replay intro
          </DevButton>
          <DevButton onClick={() => navigate('/onboarding')}>Onboarding</DevButton>
          <DevButton onClick={() => navigate('/map')}>Map</DevButton>
          <DevButton onClick={() => navigate('/tracker/mosaic')}>Mosaic</DevButton>
          <DevButton onClick={() => navigate('/tracker/elixir')}>Water of Life letters</DevButton>
          <DevButton onClick={() => navigate('/finale')}>Finale</DevButton>
          <DevButton onClick={() => navigate('/ending')}>Ending</DevButton>
        </div>
      </section>

      <section className="mb-6 rounded-md border border-ink-400/30 bg-parchment-50 p-3 text-sm">
        <h2 className="mb-2 font-display text-lg text-ink-900">Current state</h2>
        <p>Team: {progress.teamName ?? '—'} ({progress.sealId ?? 'no seal'})</p>
        <p>Current stop: {progress.currentStopId ?? '—'}</p>
        <p>Solved: {progress.solvedLocationIds.join(', ') || 'none'}</p>
        <p>Clean tiles: {progress.cleanTileIndexes.length}/8</p>
        <p>
          Letters: {progress.collectedLetterIndexes.map((i) => huntRoute.finalAnswer[i]).join('') || 'none'}
        </p>
        <p>Finale complete: {String(progress.finaleComplete)}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg text-ink-900">All stops (content preview)</h2>
        <p className="text-xs text-ink-500">
          Opens any puzzle to preview it, but the server only accepts an answer for the team's actual current stop
          above — jumping ahead here won't let you skip.
        </p>
        {locations.map((location) => {
          const puzzle = puzzles.find((p) => p.id === location.puzzleId);
          const solved = progress.solvedLocationIds.includes(location.id);
          const current = progress.currentStopId === location.id;
          return (
            <div
              key={location.id}
              className="flex items-center justify-between gap-3 rounded-md border border-ink-400/20 bg-parchment-50 p-3"
            >
              <div>
                <p className="font-display text-base text-ink-900">
                  {location.name} {solved && <span className="text-xs text-gold-600">(solved)</span>}
                  {current && <span className="text-xs text-oxblood-600"> (current)</span>}
                </p>
                <p className="text-xs text-ink-500">
                  type: {puzzle?.type ?? '—'} · answer: {puzzle ? displayOf(puzzle.answer) : '—'}
                  {puzzle?.followUpQuestion ? ` · follow-up: ${displayOf(puzzle.followUpQuestion.answer)}` : ''} · tile{' '}
                  {location.tileIndex} · letter{' '}
                  {location.letterIndex !== undefined ? huntRoute.finalAnswer[location.letterIndex] : '—'}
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
