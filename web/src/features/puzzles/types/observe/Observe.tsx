import { AnswerForm } from '../shared/AnswerForm';
import type { PuzzleComponentProps } from '../../registry';

/** "Look around and tell us what you see" — generic observation puzzle, text-answer for pre-beta. */
export function Observe({ onSubmit }: PuzzleComponentProps) {
  return <AnswerForm onSubmit={onSubmit} placeholder="What do you observe?" />;
}
