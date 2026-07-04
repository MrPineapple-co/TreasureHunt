import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { Texture } from '@/components/Texture';
import { Dock } from '@/components/Dock';
import { Mosaic } from './Mosaic';

export function MosaicScreen() {
  const navigate = useNavigate();
  const cleanTileIndexes = useProgressStore((s) => s.cleanTileIndexes);
  const [fullscreen, setFullscreen] = useState(false);
  const complete = cleanTileIndexes.length === 8;

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-6 bg-parchment-100 px-6">
      <Texture grain={false} />

      <button
        onClick={() => navigate('/map')}
        aria-label="Back to map"
        className="safe-top absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50 shadow-card"
      >
        <span className="text-ink-700">←</span>
      </button>

      <h1 className="z-10 font-display text-2xl text-ink-900">The Restoration</h1>
      <p className="z-10 text-center text-sm text-ink-500">
        {complete ? 'Every tile is clean. The painting is whole again.' : `${cleanTileIndexes.length} of 8 tiles restored.`}
      </p>

      <div className="z-10 w-full max-w-sm">
        <Mosaic cleanTileIndexes={cleanTileIndexes} onTap={() => setFullscreen(true)} />
      </div>

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-ink-900/95 p-6"
            onClick={() => setFullscreen(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <Mosaic cleanTileIndexes={cleanTileIndexes} />
            </motion.div>
            <p className="text-sm text-parchment-100/70">Tap anywhere to close</p>
          </motion.div>
        )}
      </AnimatePresence>

      {!fullscreen && <Dock />}
    </div>
  );
}
