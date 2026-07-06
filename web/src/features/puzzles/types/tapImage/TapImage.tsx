import { useState } from 'react';
import { motion } from 'framer-motion';
import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

interface HitRegion {
  x: number; // 0..1, fraction of image width
  y: number;
  width: number;
  height: number;
}

/** Player taps a region on the image (e.g. a mural's signature) to reveal the answer field. */
export function TapImage({ puzzle, onSubmit }: PuzzleComponentProps) {
  const image = puzzle.data.image as string | undefined;
  const hitRegion = puzzle.data.hitRegion as HitRegion | undefined;
  const [tapped, setTapped] = useState(false);

  return (
    <div className="space-y-4">
      {image && (
        <div className="relative mx-auto w-fit overflow-hidden rounded-md shadow-card">
          <img src={image} alt="" className="max-h-64 w-auto object-contain" />
          {hitRegion && !tapped && (
            <motion.button
              type="button"
              aria-label="Tap the highlighted area"
              onClick={() => setTapped(true)}
              className="absolute rounded-full border-2 border-dashed border-gold-400"
              style={{
                left: `${hitRegion.x * 100}%`,
                top: `${hitRegion.y * 100}%`,
                width: `${hitRegion.width * 100}%`,
                height: `${hitRegion.height * 100}%`,
              }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.6 }}
            />
          )}
        </div>
      )}
      {tapped ? (
        <AnswerForm onSubmit={onSubmit} placeholder="His number on the key" />
      ) : (
        <p className="text-center text-sm text-ink-500">Tap the highlighted area on the image.</p>
      )}
    </div>
  );
}
