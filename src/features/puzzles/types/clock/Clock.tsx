import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

/** Displays the shop clock face the player needs to read on-site; they type the time as 4 digits. */
export function Clock({ puzzle, onSubmit }: PuzzleComponentProps) {
  const targetTime = puzzle.data.targetTime as string | undefined; // TODO: real content — dummy display for pre-beta

  return (
    <div className="space-y-4">
      <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-4 border-ink-700 bg-parchment-50 shadow-card">
        <span className="font-display text-2xl text-ink-900">{targetTime ?? '--:--'}</span>
      </div>
      <p className="text-center text-sm text-ink-500">Enter the time shown as four digits, no colon (e.g. 0829).</p>
      <AnswerForm onSubmit={onSubmit} placeholder="0000" />
    </div>
  );
}
