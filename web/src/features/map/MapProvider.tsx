import type { ReactNode } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined;

/**
 * Map-engine seam. Everything downstream (ThemedMap, Markers, NavPanel)
 * talks to @vis.gl/react-google-maps. To swap to MapLibre GL later, this is
 * the only file that changes: replace APIProvider with a MapLibre context
 * provider and update ThemedMap's <Map> to a MapLibre <Map>. Feature
 * components consume the map via useMap()/props, not this provider directly.
 */
export function MapProvider({ children }: { children: ReactNode }) {
  if (!GOOGLE_MAPS_KEY) {
    return (
      <div className="flex h-full items-center justify-center bg-parchment-100 p-8 text-center">
        <p className="font-display text-lg text-oxblood-600">
          Missing VITE_GOOGLE_MAPS_KEY — add it to .env (see .env.example) and restart the dev server.
        </p>
      </div>
    );
  }

  return <APIProvider apiKey={GOOGLE_MAPS_KEY}>{children}</APIProvider>;
}
