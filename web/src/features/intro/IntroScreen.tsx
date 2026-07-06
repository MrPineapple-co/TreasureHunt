import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Typewriter } from '@/components/Typewriter';
import { markSeen } from '@/lib/seenFlags';

const PHASES: string[][] = [
  [
    "In 2021, a painting came to me for cleaning — a harbour fire, painted from life more than a century ago.",
    "Under the varnish, faces surfaced that the painter never admitted were there.",
    "And behind the canvas, sealed for a hundred and fifty years: a letter that was never sent.",
    "It spoke of poisoned water. A prince who nearly died of it. And a fire lit to bury both — with an innocent man's name nailed to the blame.",
    "The people it accuses are dead. What they did is not finished. I can't take this to anyone official — you'll understand why. So I'm handing it to you.",
  ],
  [
    'One place will open on your map. Travel to it. Solve what waits there, and the next will open.',
    'Restore the picture they tried to burn. Let the truth surface.',
  ],
];

/** First-run-only sequence shown before onboarding — see markSeen('intro'). */
export function IntroScreen() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState(0);
  const [phaseDone, setPhaseDone] = useState(false);
  const [skip, setSkip] = useState(false);

  function finishIntro() {
    markSeen('intro');
    navigate('/onboarding', { replace: true });
  }

  function handleTap() {
    if (!phaseDone) {
      setSkip(true);
      return;
    }
    if (phase < PHASES.length - 1) {
      setPhase((p) => p + 1);
      setSkip(false);
      setPhaseDone(false);
    } else {
      finishIntro();
    }
  }

  return (
    <div
      onClick={handleTap}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleTap()}
      className="relative flex h-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-ink-900 px-8 text-center"
    >
      <img
        src="/assets/painting/full-grimy.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-ink-900/70" />

      <motion.div
        key={phase}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="z-10 max-w-sm"
      >
        <Typewriter
          key={phase}
          lines={PHASES[phase]}
          skip={skip}
          onDone={() => setPhaseDone(true)}
          className="space-y-3"
          lineClassName="text-base italic leading-relaxed text-parchment-50"
        />
      </motion.div>

      {phaseDone && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="z-10 absolute bottom-10 text-xs uppercase tracking-widest text-gold-400"
        >
          Tap to continue
        </motion.p>
      )}
    </div>
  );
}
