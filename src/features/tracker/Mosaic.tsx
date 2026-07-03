import { motion } from 'framer-motion';
import { MOSAIC_CLIP_PATHS, MOSAIC_SVG_POINTS } from '@/lib/mosaicShapes';

interface MosaicProps {
  cleanTileIndexes: number[];
  onTap?: () => void;
}

/**
 * The restoration painting: one clean image sits underneath, with the
 * grimy version cut into 8 irregular mosaic pieces on top. Each piece
 * fades away independently as its stop is solved, revealing the clean
 * painting beneath through the exact same jagged shape. A thin SVG outline
 * traces every piece so it's obvious at a glance which sections are done
 * (gold seam) versus still grimy (faint dark seam).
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

      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        {MOSAIC_SVG_POINTS.map((points, i) => {
          const clean = cleanTileIndexes.includes(i);
          return (
            <motion.polygon
              key={i}
              points={points}
              fill="none"
              vectorEffect="non-scaling-stroke"
              initial={false}
              animate={{
                stroke: clean ? '#d4af5a' : 'rgba(28, 19, 11, 0.35)',
                strokeWidth: clean ? 1.5 : 1,
              }}
              transition={{ duration: 0.9 }}
            />
          );
        })}
      </svg>
    </button>
  );
}
