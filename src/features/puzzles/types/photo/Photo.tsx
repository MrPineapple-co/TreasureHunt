import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

/** Compare a historic reference photo against what the player sees now (or a single reference), then answer. */
export function Photo({ puzzle, onSubmit }: PuzzleComponentProps) {
  const referenceImage = puzzle.data.referenceImage as string | undefined;
  const compareImage = puzzle.data.compareImage as string | undefined;

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        {referenceImage && (
          <img src={referenceImage} alt="Reference" className="h-40 flex-1 rounded-md object-cover shadow-card" />
        )}
        {compareImage && (
          <img src={compareImage} alt="Now" className="h-40 flex-1 rounded-md object-cover shadow-card" />
        )}
      </div>
      <AnswerForm onSubmit={onSubmit} />
    </div>
  );
}
