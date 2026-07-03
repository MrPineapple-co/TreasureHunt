import { motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { Texture } from '@/components/Texture';

// TODO: real content — this is a stub ending so the loop is testable end-to-end pre-beta.
export function EndingScreen() {
  const teamName = useProgressStore((s) => s.teamName);

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-6 bg-ink-900 px-8 text-center">
      <Texture />
      <motion.img
        src="/assets/brand/wax-seal.svg"
        alt=""
        width={96}
        height={96}
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 14 }}
        className="z-10"
      />
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="text-gold-shine-dark z-10 font-display text-3xl"
      >
        The Truth Is Out
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="z-10 max-w-xs text-base italic text-parchment-100/80"
      >
        {teamName ?? 'Your team'} restored the painting and named the Elixir. Mara's letter finally makes sense —
        but that's a story for the full hunt.
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="z-10 text-xs uppercase tracking-widest text-gold-400"
      >
        End of pre-beta
      </motion.p>
    </div>
  );
}
