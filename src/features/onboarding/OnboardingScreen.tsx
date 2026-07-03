import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/Button';
import { Texture } from '@/components/Texture';
import { useProgressStore } from '@/store/progressStore';
import { slugifyTeamId } from '@/lib/slug';
import { SealPicker } from './SealPicker';

export function OnboardingScreen() {
  const navigate = useNavigate();
  const setTeam = useProgressStore((s) => s.setTeam);
  const [name, setName] = useState('');
  const [sealId, setSealId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = name.trim().length >= 2 && sealId !== null;

  async function handleBegin() {
    if (!canSubmit || !sealId) return;
    setSubmitting(true);
    const teamId = slugifyTeamId(name);
    await setTeam(teamId, name.trim(), sealId);
    navigate('/map');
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
        className="z-10 mb-10 mt-2 max-w-xs text-center text-base italic text-ink-500"
      >
        Mara left a letter, a burnt map, and eight pieces of a painting. Someone in this town
        knows why.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="z-10 w-full max-w-sm space-y-8"
      >
        <div>
          <label htmlFor="team-name" className="mb-2 block text-xs uppercase tracking-widest text-ink-500">
            Team name
          </label>
          <input
            id="team-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="The Restorers"
            maxLength={32}
            className="w-full border-b-2 border-ink-400/50 bg-transparent pb-2 font-display text-2xl text-ink-900 placeholder:text-ink-400/60 focus:border-oxblood-600 focus:outline-none"
          />
        </div>

        <div>
          <p className="mb-3 text-center text-xs uppercase tracking-widest text-ink-500">Choose your seal</p>
          <SealPicker selectedId={sealId} onSelect={setSealId} />
        </div>

        <Button variant="primary" fullWidth disabled={!canSubmit || submitting} onClick={handleBegin}>
          {submitting ? 'Sealing…' : 'Begin the Hunt'}
        </Button>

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
