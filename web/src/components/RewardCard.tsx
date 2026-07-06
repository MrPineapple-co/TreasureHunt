import { motion } from 'framer-motion';

interface RewardCardProps {
  title: string;
  body: string;
  image?: string;
}

/** One-shot themed "ticket" card — the tramway/gallery rewards. */
export function RewardCard({ title, body, image }: RewardCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="mx-auto max-w-xs space-y-2 rounded-md border border-gold-400/40 bg-parchment-50 p-4 text-center shadow-card"
    >
      {image && <img src={image} alt="" className="mx-auto h-28 rounded-sm object-contain" />}
      <p className="font-display text-lg text-ink-900">{title}</p>
      <p className="text-sm text-ink-600">{body}</p>
    </motion.div>
  );
}
