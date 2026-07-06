import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import { Texture } from '@/components/Texture';
import { useProgressStore } from '@/store/progressStore';
import { leaderboardApi } from '@/services/leaderboardApi';
import type { TeamState } from '@/services/teamApi';
import { sealOptions } from './seals';
import { SealPicker } from './SealPicker';

type Mode = 'create' | 'join';

export function OnboardingScreen() {
  const navigate = useNavigate();
  const createTeam = useProgressStore((s) => s.createTeam);
  const joinTeam = useProgressStore((s) => s.joinTeam);

  // Ask for location permission up front, at the start of the hunt, rather than
  // waiting until a puzzle needs a geofence check or the map needs a player dot.
  useEffect(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      () => {},
      () => {},
      { maximumAge: 60000, timeout: 10000 },
    );
  }, []);

  // Live so a team created by someone else mid-onboarding shows up without a refresh.
  const [existingTeams, setExistingTeams] = useState<TeamState[] | null>(null);
  useEffect(() => {
    void leaderboardApi.getLeaderboard().then(setExistingTeams);
    return leaderboardApi.subscribeLeaderboard(setExistingTeams);
  }, []);
  const hasTeamsToJoin = (existingTeams?.length ?? 0) > 0;

  const [mode, setMode] = useState<Mode>('create');
  const [teamName, setTeamName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [sealId, setSealId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Join mode is select-a-team-then-fill-in, not free typing, so switching
  // modes (or the list changing) should always start from a clean slate.
  function switchMode(next: Mode) {
    setMode(next);
    setTeamName('');
    setError(null);
  }

  const canSubmit =
    teamName.trim().length >= 2 &&
    playerName.trim().length >= 1 &&
    /^\d{4}$/.test(passcode) &&
    (mode === 'join' || sealId !== null);

  async function handleBegin() {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);
    const result =
      mode === 'create' ? await createTeam(teamName, passcode, sealId!, playerName) : await joinTeam(teamName, passcode, playerName);
    setSubmitting(false);
    if (result.ok) {
      navigate('/map');
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-y-auto bg-parchment-100 px-8 py-12">
      <Texture />

      <motion.img
        src="/assets/brand/wax-seal.svg"
        alt=""
        width={72}
        height={72}
        initial={{ opacity: 0, y: -12, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="z-10 mb-6 drop-shadow-lg"
      />

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="text-gold-shine-light z-10 text-center font-display text-3xl leading-tight"
      >
        The Burning Truth
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="z-10 mb-8 mt-2 max-w-xs text-center text-base italic text-ink-500"
      >
        A letter, a burnt map, and eight pieces of a painting. Someone in this town knows why.
      </motion.p>

      {hasTeamsToJoin && (
        <div className="z-10 mb-6 flex rounded-md border border-ink-400/40 bg-parchment-50 p-1 text-sm">
          <button
            type="button"
            onClick={() => switchMode('create')}
            className={`rounded-sm px-4 py-1.5 uppercase tracking-widest transition-colors ${mode === 'create' ? 'bg-oxblood-600 text-parchment-50' : 'text-ink-600'}`}
          >
            New team
          </button>
          <button
            type="button"
            onClick={() => switchMode('join')}
            className={`rounded-sm px-4 py-1.5 uppercase tracking-widest transition-colors ${mode === 'join' ? 'bg-oxblood-600 text-parchment-50' : 'text-ink-600'}`}
          >
            Join team
          </button>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="z-10 w-full max-w-sm space-y-6"
      >
        {mode === 'join' && !teamName && (
          <div>
            <p className="mb-3 text-center text-xs uppercase tracking-widest text-ink-500">Pick your team</p>
            <div className="space-y-2">
              {existingTeams?.map((team) => {
                const seal = sealOptions.find((s) => s.id === team.sealId) ?? sealOptions[0];
                return (
                  <button
                    key={team.teamId}
                    type="button"
                    onClick={() => setTeamName(team.teamName)}
                    className="flex w-full items-center gap-3 rounded-md border border-ink-400/30 bg-parchment-50 px-4 py-3 text-left shadow-card active:opacity-70"
                  >
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: seal.color }} />
                    <span className="font-display text-lg text-ink-900">{team.teamName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(mode === 'create' || teamName) && (
          <>
            {mode === 'create' && (
              <div>
                <label htmlFor="team-name" className="mb-2 block text-xs uppercase tracking-widest text-ink-500">
                  Team name
                </label>
                <input
                  id="team-name"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="The Restorers"
                  maxLength={32}
                  className="w-full border-b-2 border-ink-400/50 bg-transparent pb-2 font-display text-2xl text-ink-900 placeholder:text-ink-400/60 focus:border-oxblood-600 focus:outline-none"
                />
              </div>
            )}

            {mode === 'join' && teamName && (
              <div className="flex items-center justify-between">
                <p className="font-display text-2xl text-ink-900">{teamName}</p>
                <button
                  type="button"
                  onClick={() => setTeamName('')}
                  className="text-xs uppercase tracking-widest text-ink-500 underline underline-offset-2"
                >
                  Change
                </button>
              </div>
            )}

            <div className="flex gap-4">
              <div className="flex-1">
                <label htmlFor="player-name" className="mb-2 block text-xs uppercase tracking-widest text-ink-500">
                  Your name
                </label>
                <input
                  id="player-name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Alex"
                  maxLength={24}
                  className="w-full border-b-2 border-ink-400/50 bg-transparent pb-2 font-display text-xl text-ink-900 placeholder:text-ink-400/60 focus:border-oxblood-600 focus:outline-none"
                />
              </div>
              <div className="w-28">
                <label htmlFor="passcode" className="mb-2 block text-xs uppercase tracking-widest text-ink-500">
                  Passcode
                </label>
                <input
                  id="passcode"
                  inputMode="numeric"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="0000"
                  className="w-full border-b-2 border-ink-400/50 bg-transparent pb-2 text-center font-display text-xl tracking-[0.3em] text-ink-900 placeholder:text-ink-400/60 focus:border-oxblood-600 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {mode === 'create' && (
          <div>
            <p className="mb-3 text-center text-xs uppercase tracking-widest text-ink-500">Choose your seal</p>
            <SealPicker selectedId={sealId} onSelect={setSealId} />
          </div>
        )}
        {mode === 'join' && teamName && (
          <p className="text-center text-xs text-ink-500">
            Ask whoever started this team for the 4-digit passcode.
          </p>
        )}

        {error && <p className="text-center text-sm text-oxblood-600">{error}</p>}

        {(mode === 'create' || teamName) && (
          <Button variant="primary" fullWidth disabled={!canSubmit || submitting} onClick={handleBegin}>
            {submitting ? 'Sealing…' : mode === 'create' ? 'Begin the Hunt' : 'Join the Hunt'}
          </Button>
        )}

        {import.meta.env.DEV && (
          <button
            onClick={() => navigate('/dev')}
            className="mx-auto block text-xs uppercase tracking-widest text-ink-400 underline underline-offset-2"
          >
            Dev test mode
          </button>
        )}
      </motion.div>
    </div>
  );
}
