import { useRef, useState } from 'react';
import { Button } from '@/components/Button';

interface PhotoCaptureProps {
  prompt: string;
  onCaptured: (photo: Blob) => void;
}

/** A single tap opens the device camera (or photo picker on desktop) via a native file input. */
export function PhotoCapture({ prompt, onCaptured }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    onCaptured(file);
  }

  return (
    <div className="space-y-3 text-center">
      <p className="text-sm text-parchment-100/80">{prompt}</p>
      {previewUrl && (
        <img src={previewUrl} alt="Your scrapbook photo" className="mx-auto h-32 w-32 rounded-md object-cover shadow-card" />
      )}
      <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={handleChange} className="hidden" />
      <Button variant="ghost" onClick={() => inputRef.current?.click()}>
        {previewUrl ? 'Retake photo' : 'Take photo'}
      </Button>
    </div>
  );
}
