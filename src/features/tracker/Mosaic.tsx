import { motion } from 'framer-motion';

interface MosaicProps {
  cleanTileIndexes: number[];
  onTap?: () => void;
  tileCount?: number;
  cols?: number;
}

/** The restoration painting: 8 tiles that flip from grimy to clean as stops are solved. */
export function Mosaic({ cleanTileIndexes, onTap, tileCount = 8, cols = 4 }: MosaicProps) {
  const tiles = Array.from({ length: tileCount }, (_, i) => i);

  return (
    <button
      type="button"
      onClick={onTap}
      className="grid w-full gap-1 overflow-hidden rounded-md shadow-raised"
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      aria-label="Open mosaic fullscreen"
    >
      {tiles.map((i) => {
        const clean = cleanTileIndexes.includes(i);
        return (
          <motion.div key={i} className="relative aspect-square overflow-hidden" initial={false}>
            <motion.img
              src={`/assets/painting/tiles/tile-${i}_grimy.png`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              initial={false}
              animate={{ opacity: clean ? 0 : 1 }}
              transition={{ duration: 0.6 }}
            />
            <motion.img
              src={`/assets/painting/tiles/tile-${i}_clean.png`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              initial={false}
              animate={{ opacity: clean ? 1 : 0, scale: clean ? 1 : 1.04 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        );
      })}
    </button>
  );
}
