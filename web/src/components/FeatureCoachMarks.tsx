import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { hasSeen, markSeen } from '@/lib/seenFlags';
import { CoachMark } from '@/components/CoachMark';

const STEPS = [
  {
    key: 'coach-painting',
    text: 'This is the painting they tried to destroy. Every place you solve restores a piece of it.',
  },
  { key: 'coach-journal', text: "Everything you uncover is kept here — re-read any clue you've solved." },
  { key: 'coach-leaderboard', text: "You're not the only team on this. See where you stand." },
] as const;

/** A pause between one coach mark dismissing and the next appearing, so they never stack. */
const BEAT_MS = 700;

function nextUnseen() {
  return STEPS.find((s) => !hasSeen(s.key)) ?? null;
}

/**
 * Introduces the Painting, Journal and Ranks tabs one at a time, each only
 * once, after the team's first solve reveals them in the Dock. Mounted on
 * the map screen, since that's where players land after every solve.
 */
export function FeatureCoachMarks() {
  const solved = useProgressStore((s) => s.solvedLocationIds.length > 0);
  const [active, setActive] = useState<(typeof STEPS)[number] | null>(null);

  useEffect(() => {
    if (!solved || active) return;
    setActive(nextUnseen());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  function dismiss() {
    if (!active) return;
    markSeen(active.key);
    setActive(null);
    setTimeout(() => setActive(nextUnseen()), BEAT_MS);
  }

  return <AnimatePresence>{active && <CoachMark key={active.key} text={active.text} onDismiss={dismiss} />}</AnimatePresence>;
}
