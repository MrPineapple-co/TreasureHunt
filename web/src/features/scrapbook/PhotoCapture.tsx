import { useRef } from 'react';

interface PhotoCaptureProps {
  /** Shown as a title/tooltip only — the on-screen invite stays a single generic line by design. */
  prompt?: string;
  onCaptured: (photo: Blob) => void;
}

function CameraGlyph() {
  return (
    <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  );
}

/** Understated, opt-in nudge — never a blocking modal, just a quiet one-line invite with a small camera affordance. */
export function PhotoCapture({ prompt, onCaptured }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onCaptured(file);
  }

  return (
    <button
      type="button"
      title={prompt}
      onClick={() => inputRef.current?.click()}
      className="mx-auto flex items-center gap-2 rounded-full border border-parchment-100/20 bg-parchment-100/5 px-4 py-2 text-xs text-parchment-100/70"
    >
      <CameraGlyph />
      <span>Keep this? Add it to your scrapbook.</span>
      <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={handleChange} className="hidden" />
    </button>
  );
}
