import { useState } from 'react';
import { motion } from 'framer-motion';

interface HUDProps {
  targetName?: string;
  teamName?: string | null;
  passcode?: string | null;
  tilesClean: number;
  tilesTotal: number;
  lettersCollected: number;
  lettersTotal: number;
  onOpenMosaic: () => void;
  onOpenElixir: () => void;
}

/** Floating top chrome: current target + a tap-through peek at both trackers. Dumb/presentational. */
export function HUD({
  targetName,
  teamName,
  passcode,
  tilesClean,
  tilesTotal,
  lettersCollected,
  lettersTotal,
  onOpenMosaic,
  onOpenElixir,
}: HUDProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyInvite() {
    if (!teamName || !passcode) return;
    try {
      await navigator.clipboard.writeText(`${teamName} · ${passcode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be denied — the text is already visible on screen either way.
    }
  }

  return (
    <motion.div
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.1 }}
      className="safe-top fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-3"
    >
      <div className="glass-panel rounded-md px-4 py-2 shadow-card">
        <p className="text-xs uppercase tracking-widest text-ink-500">Target</p>
        <p className="font-display text-lg leading-tight text-ink-900">{targetName ?? 'The hunt is complete'}</p>
        {teamName && passcode && (
          <button
            onClick={handleCopyInvite}
            className="mt-1.5 block text-left text-[10px] uppercase tracking-widest text-ink-500"
            aria-label="Copy team name and passcode to invite others"
          >
            {copied ? 'Copied!' : (
              <>
                Invite: <span className="text-ink-700">{teamName} · {passcode}</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onOpenMosaic}
          className="glass-panel flex flex-col items-center rounded-md px-3 py-2 shadow-card"
          aria-label="Open mosaic"
        >
          <span className="font-display text-lg text-ink-900">
            {tilesClean}/{tilesTotal}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-ink-500">Mosaic</span>
        </button>
        <button
          onClick={onOpenElixir}
          className="glass-panel flex flex-col items-center rounded-md px-3 py-2 shadow-card"
          aria-label="Open elixir tracker"
        >
          <span className="font-display text-lg text-ink-900">
            {lettersCollected}/{lettersTotal}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-ink-500">Letters</span>
        </button>
      </div>
    </motion.div>
  );
}
