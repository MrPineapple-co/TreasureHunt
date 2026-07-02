import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

/** Minimal placeholder puzzle: accepts the configured answer, nothing else. Used by hotel/gallery pre-beta and as the type fallback. */
export function Stub({ onSubmit }: PuzzleComponentProps) {
  return <AnswerForm onSubmit={onSubmit} />;
}
