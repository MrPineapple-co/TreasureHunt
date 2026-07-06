import type { ComponentType } from 'react';
import type { Puzzle, PuzzleType } from '@/data/route.config';
import { Jigsaw } from './types/jigsaw/Jigsaw';
import { T9 } from './types/t9/T9';
import { Photo } from './types/photo/Photo';
import { Observe } from './types/observe/Observe';
import { TapImage } from './types/tapImage/TapImage';
import { Clock } from './types/clock/Clock';
import { EmblemOrder } from './types/emblemOrder/EmblemOrder';
import { Stub } from './types/stub/Stub';

export interface PuzzleComponentProps {
  puzzle: Puzzle;
  /** Call with the player's answer/result — PuzzleHost validates it against puzzle.answer. */
  onSubmit: (value: string) => void;
}

/** type -> component. Add a new PuzzleType by adding a folder under types/ and registering it here. */
export const puzzleRegistry: Record<PuzzleType, ComponentType<PuzzleComponentProps>> = {
  jigsaw: Jigsaw,
  t9: T9,
  photo: Photo,
  observe: Observe,
  tapImage: TapImage,
  clock: Clock,
  emblemOrder: EmblemOrder,
  stub: Stub,
};
