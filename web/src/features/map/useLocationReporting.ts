import { useEffect, useRef } from 'react';
import { useProgressStore } from '@/store/progressStore';
import { usePlayerLocation } from './usePlayerLocation';

const REPORT_INTERVAL_MS = 25000;

/** While a hunt is active and location permission is granted, pings the server every ~25s for the organizer monitor. */
export function useLocationReporting() {
  const position = usePlayerLocation();
  const teamId = useProgressStore((s) => s.teamId);
  const playerId = useProgressStore((s) => s.playerId);
  const finaleComplete = useProgressStore((s) => s.finaleComplete);
  const reportLocation = useProgressStore((s) => s.reportLocation);

  const positionRef = useRef(position);
  positionRef.current = position;

  useEffect(() => {
    if (!teamId || !playerId || finaleComplete) return;
    const interval = setInterval(() => {
      const pos = positionRef.current;
      if (pos) void reportLocation(pos.lat, pos.lng);
    }, REPORT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [teamId, playerId, finaleComplete, reportLocation]);
}
