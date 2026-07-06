import { useRef } from 'react';

interface PhotoCaptureProps {
  /** The specific photo op for this stop (e.g. "Photograph the bench") — shown on screen, not just a hover tooltip. */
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

/** Understated, opt-in nudge — never a blocking modal, just a quiet invite with a small camera affordance. */
export function PhotoCapture({ prompt, onCaptured }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onCaptured(file);
  }

  return (
    <div className="mx-auto flex flex-col items-center gap-2">
      {prompt && <p className="max-w-xs text-center text-xs italic text-parchment-100/70">{prompt}</p>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mx-auto flex items-center gap-2 rounded-full border border-parchment-100/20 bg-parchment-100/5 px-4 py-2 text-xs text-parchment-100/70"
      >
        <CameraGlyph />
        <span>Save this memory to your scrapbook!</span>
        {/* Front camera by default — these are team photos now, not landmark photos. */}
        <input ref={inputRef} type="file" accept="image/*" capture="user" onChange={handleChange} className="hidden" />
      </button>
    </div>
  );
}
