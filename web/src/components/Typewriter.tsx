import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/reducedMotion';

interface TypewriterProps {
  /** One paragraph per entry — each finishes typing before the next starts. */
  lines: string[];
  /** Set true to instantly reveal everything (e.g. the player tapped to skip). */
  skip?: boolean;
  /** Fires once every line is fully visible, whether by typing out or by skip. */
  onDone?: () => void;
  charDelayMs?: number;
  lineGapMs?: number;
  className?: string;
  lineClassName?: string;
}

/**
 * Reusable character-by-character reveal for the narrator's story beats.
 * Never gates anything itself — callers decide whether tapping should skip
 * the animation, advance a sequence, or both (see IntroScreen/PuzzleHost).
 */
export function Typewriter({
  lines,
  skip = false,
  onDone,
  charDelayMs = 26,
  lineGapMs = 450,
  className,
  lineClassName,
}: TypewriterProps) {
  const reduced = prefersReducedMotion();
  const [visibleChars, setVisibleChars] = useState<number[]>(() => lines.map(() => 0));
  const doneFiredRef = useRef(false);
  // Callers often pass an inline array literal (e.g. lines={[location.blurb]}), which gets a
  // new identity on every render even when the content hasn't changed. Keying the effect off
  // the actual text instead of the array reference stops it from restarting mid-type.
  const linesSignature = lines.join('\n');

  useEffect(() => {
    doneFiredRef.current = false;

    if (reduced || skip) {
      setVisibleChars(lines.map((l) => l.length));
      if (!doneFiredRef.current) {
        doneFiredRef.current = true;
        onDone?.();
      }
      return;
    }

    setVisibleChars(lines.map(() => 0));
    let cancelled = false;
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timeouts.push(setTimeout(resolve, ms));
      });

    async function run() {
      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        for (let ci = 1; ci <= line.length; ci++) {
          await wait(charDelayMs);
          if (cancelled) return;
          setVisibleChars((prev) => {
            const next = [...prev];
            next[li] = ci;
            return next;
          });
        }
        if (li < lines.length - 1) {
          await wait(lineGapMs);
          if (cancelled) return;
        }
      }
      if (!cancelled && !doneFiredRef.current) {
        doneFiredRef.current = true;
        onDone?.();
      }
    }

    void run();
    return () => {
      cancelled = true;
      timeouts.forEach(clearTimeout);
    };
    // Re-run only when the content or an external skip/motion preference changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesSignature, skip, reduced]);

  return (
    <div className={className}>
      {lines.map((line, i) => (
        <p key={i} className={lineClassName}>
          {line.slice(0, visibleChars[i])}
        </p>
      ))}
    </div>
  );
}
