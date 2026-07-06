import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

/** "Look around and tell us what you see" — optionally shows a reference photo of the thing to count/read. */
export function Observe({ puzzle, onSubmit }: PuzzleComponentProps) {
  const referenceImage = puzzle.data.referenceImage as string | undefined;

  return (
    <div className="space-y-4">
      {referenceImage && (
        <img src={referenceImage} alt="Reference" className="mx-auto w-full max-w-sm rounded-md object-contain shadow-card" />
      )}
      <AnswerForm onSubmit={onSubmit} placeholder="What do you observe?" />
    </div>
  );
}
