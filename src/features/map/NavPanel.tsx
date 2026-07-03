import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import type { LatLng } from '@/data/route.config';
import { distanceMeters, formatDistance, walkingEtaMinutes, googleMapsDirectionsUrl } from '@/lib/geo';

interface NavPanelProps {
  origin: LatLng | null;
  destination: LatLng;
  destinationName: string;
  /** Reopens the location's info sheet (name/blurb/actions). */
  onOpenDetails: () => void;
  /** Cancels navigation and hides this panel. */
  onClose: () => void;
}

/**
 * Draws an in-app walking route to the target on the themed map (default),
 * with distance/ETA, plus an "Open in Maps" deep-link fallback that hands
 * off to the device's native maps app. Deliberately NOT wrapped in the
 * modal Sheet — it's a slim floating card so the map stays fully visible
 * and draggable while the player is actually walking.
 */
export function NavPanel({ origin, destination, destinationName, onOpenDetails, onClose }: NavPanelProps) {
  const map = useMap();
  const routesLibrary = useMapsLibrary('routes');
  const rendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const [routeMeters, setRouteMeters] = useState<number | null>(null);

  useEffect(() => {
    if (!map || !routesLibrary) return;
    const renderer = new routesLibrary.DirectionsRenderer({
      map,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#712c26',
        strokeOpacity: 0.85,
        strokeWeight: 4,
      },
    });
    rendererRef.current = renderer;
    return () => renderer.setMap(null);
  }, [map, routesLibrary]);

  useEffect(() => {
    if (!routesLibrary || !rendererRef.current || !origin) return;
    const service = new routesLibrary.DirectionsService();
    let cancelled = false;

    service
      .route({
        origin,
        destination,
        travelMode: routesLibrary.TravelMode.WALKING,
      })
      .then((result) => {
        if (cancelled || !rendererRef.current) return;
        rendererRef.current.setDirections(result);
        const leg = result.routes[0]?.legs[0];
        setRouteMeters(leg?.distance?.value ?? distanceMeters(origin, destination));
      })
      .catch(() => {
        // Directions can fail (offline, no walking route found) — fall back to straight-line distance.
        if (!cancelled) setRouteMeters(distanceMeters(origin, destination));
      });

    return () => {
      cancelled = true;
    };
  }, [routesLibrary, origin, destination]);

  const meters = routeMeters ?? (origin ? distanceMeters(origin, destination) : null);

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      className="glass-panel safe-bottom fixed inset-x-3 bottom-3 z-30 rounded-md px-4 py-3 shadow-raised"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Stop navigating"
        className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-ink-500"
      >
        ✕
      </button>
      <button type="button" onClick={onOpenDetails} className="flex w-full items-center justify-between gap-3 pr-6 text-left">
        <div>
          <p className="text-xs uppercase tracking-widest text-ink-500">Walking to</p>
          <p className="font-display text-base text-ink-900">{destinationName}</p>
        </div>
        <div className="text-right">
          {meters !== null ? (
            <>
              <p className="font-display text-lg text-ink-900">{formatDistance(meters)}</p>
              <p className="text-xs text-ink-500">{walkingEtaMinutes(meters)} min walk</p>
            </>
          ) : (
            <p className="text-xs text-ink-500">Locating…</p>
          )}
        </div>
      </button>
      <a
        href={googleMapsDirectionsUrl(destination)}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block text-center text-xs uppercase tracking-widest text-oxblood-600 underline underline-offset-2"
      >
        Open in Maps instead
      </a>
    </motion.div>
  );
}
