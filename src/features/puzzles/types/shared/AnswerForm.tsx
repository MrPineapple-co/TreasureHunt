import { useState, type FormEvent } from 'react';
import { Button } from '@/components/Button';

interface AnswerFormProps {
  onSubmit: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

/** Plain text-answer input, shared by the stub, photo, observe and clock puzzle types. */
export function AnswerForm({ onSubmit, disabled, placeholder = 'Type your answer' }: AnswerFormProps) {
  const [value, setValue] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onSubmit(value);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="characters"
        className="w-full rounded-md border-2 border-ink-400/40 bg-parchment-50 px-4 py-3 text-center font-display text-xl tracking-wide text-ink-900 placeholder:text-ink-400/60 focus:border-oxblood-600 focus:outline-none disabled:opacity-50"
      />
      <Button type="submit" variant="primary" fullWidth disabled={disabled || !value.trim()}>
        Submit
      </Button>
    </form>
  );
}
