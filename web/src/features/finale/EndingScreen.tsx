import { motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { Texture } from '@/components/Texture';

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
        The Truth Surfaces
      </motion.h1>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="z-10 max-w-xs space-y-3 text-base italic text-parchment-100/80"
      >
        <p>{teamName ?? 'Your team'} restored what they tried to burn.</p>
        <p>Joseph Paxton&rsquo;s name is clean. The water they killed for has its name again.</p>
        <p>The letter is finally where it was always meant to go — read, and believed.</p>
      </motion.div>
    </div>
  );
}
