import { motion } from 'framer-motion';
import { MOSAIC_CLIP_PATHS } from '@/lib/mosaicShapes';

interface MosaicProps {
  cleanTileIndexes: number[];
  onTap?: () => void;
}

/**
 * The restoration painting: one clean image sits underneath, with the
 * grimy version cut into 8 irregular mosaic pieces on top. Each piece
 * fades away independently as its stop is solved, revealing the clean
 * painting beneath through the exact same jagged shape — no grid, no
 * borders, just the picture slowly winning back from the soot.
 */
export function Mosaic({ cleanTileIndexes, onTap }: MosaicProps) {
  return (
    <button
      type="button"
      onClick={onTap}
      className="relative block aspect-[1200/806] w-full overflow-hidden rounded-md shadow-raised"
      aria-label="Open mosaic fullscreen"
    >
      <img src="/assets/painting/full.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      {MOSAIC_CLIP_PATHS.map((clipPath, i) => (
        <motion.img
          key={i}
          src="/assets/painting/full-grimy.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath }}
          initial={false}
          animate={{ opacity: cleanTileIndexes.includes(i) ? 0 : 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </button>
  );
}
