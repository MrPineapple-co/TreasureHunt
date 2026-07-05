import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Button } from '@/components/Button';
import { angleFromCenter, angleToHour, angleToMinute, formatClockAnswer } from '@/lib/clockMath';
import type { PuzzleComponentProps } from '../../registry';

const CENTER = 100;
const FACE_RADIUS = 90;
const HOUR_HAND_LENGTH = 45;
const MINUTE_HAND_LENGTH = 72;
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);

type Hand = 'hour' | 'minute';

function handPoint(angleDeg: number, length: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CENTER + Math.sin(rad) * length, y: CENTER - Math.cos(rad) * length };
}

/**
 * The player drags the hour and minute hands to match the real clock face
 * they're standing in front of, then confirms — same "type the time as
 * HHMM" answer format as before (see route.config.ts), just a physical
 * dial instead of a text field.
 */
export function Clock({ onSubmit }: PuzzleComponentProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef<Hand | null>(null);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);

  function angleFromEvent(e: ReactPointerEvent): number | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const scale = 200 / rect.width; // viewBox units per CSS pixel
    const dx = (e.clientX - (rect.left + rect.width / 2)) * scale;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * scale;
    return angleFromCenter(dx, dy);
  }

  function startDrag(hand: Hand) {
    return (e: ReactPointerEvent<SVGLineElement>) => {
      e.preventDefault();
      draggingRef.current = hand;
      e.currentTarget.setPointerCapture(e.pointerId);
    };
  }

  function handleMove(e: ReactPointerEvent<SVGSVGElement>) {
    const hand = draggingRef.current;
    if (!hand) return;
    const deg = angleFromEvent(e);
    if (deg === null) return;
    if (hand === 'minute') setMinute(angleToMinute(deg));
    else setHour(angleToHour(deg));
  }

  function endDrag() {
    draggingRef.current = null;
  }

  const hourPoint = handPoint(((hour % 12) * 30) + minute * 0.5, HOUR_HAND_LENGTH);
  const minutePoint = handPoint(minute * 6, MINUTE_HAND_LENGTH);

  return (
    <div className="space-y-4">
      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        className="mx-auto h-56 w-56 touch-none select-none"
        onPointerMove={handleMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <circle cx={CENTER} cy={CENTER} r={FACE_RADIUS} className="fill-parchment-50 stroke-ink-700" strokeWidth={3} />
        {HOURS.map((h) => {
          const { x, y } = handPoint(h * 30, FACE_RADIUS - 16);
          return (
            <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-ink-800 font-display text-xs">
              {h}
            </text>
          );
        })}

        {/* Visible hour hand, with a wider invisible line on top for an easier drag target. */}
        <line x1={CENTER} y1={CENTER} x2={hourPoint.x} y2={hourPoint.y} className="stroke-oxblood-600" strokeWidth={6} strokeLinecap="round" />
        <line
          x1={CENTER}
          y1={CENTER}
          x2={hourPoint.x}
          y2={hourPoint.y}
          stroke="transparent"
          strokeWidth={24}
          strokeLinecap="round"
          pointerEvents="stroke"
          onPointerDown={startDrag('hour')}
          className="cursor-grab active:cursor-grabbing"
        />

        <line x1={CENTER} y1={CENTER} x2={minutePoint.x} y2={minutePoint.y} className="stroke-ink-900" strokeWidth={3} strokeLinecap="round" />
        <line
          x1={CENTER}
          y1={CENTER}
          x2={minutePoint.x}
          y2={minutePoint.y}
          stroke="transparent"
          strokeWidth={20}
          strokeLinecap="round"
          pointerEvents="stroke"
          onPointerDown={startDrag('minute')}
          className="cursor-grab active:cursor-grabbing"
        />

        <circle cx={CENTER} cy={CENTER} r={5} className="fill-ink-900" />
      </svg>

      <p className="text-center font-display text-2xl tracking-wide text-ink-900">
        {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
      </p>
      <p className="text-center text-sm text-ink-500">Drag the hour and minute hands to match the clock, then confirm.</p>
      <Button variant="primary" fullWidth onClick={() => onSubmit(formatClockAnswer(hour, minute))}>
        Confirm
      </Button>
    </div>
  );
}
