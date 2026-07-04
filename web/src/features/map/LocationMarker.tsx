import { useMemo } from 'react';
import { Marker } from '@vis.gl/react-google-maps';
import type { Location } from '@/data/route.config';
import { buildSealMarkerDataUrl, resolveMarkerColor, type SealMarkerVariant } from '@/lib/sealMarker';

interface LocationMarkerProps {
  location: Location;
  state: SealMarkerVariant;
  onClick: (location: Location) => void;
  /** The team's chosen seal color (from onboarding) — markers are tinted to match. */
  sealColor: string;
}

/**
 * Classic google.maps.Marker rather than AdvancedMarker: AdvancedMarker
 * needs a Cloud Console Map ID to render at all, and a Map ID makes Google
 * ignore our inline data/mapStyle.ts JSON — which the brief calls for
 * instead. Marker works with inline styles and needs no extra GCP setup.
 */
export function LocationMarker({ location, state, onClick, sealColor }: LocationMarkerProps) {
  const size = state === 'current' ? 50 : 38;
  const color = resolveMarkerColor(location.id, sealColor);
  const iconUrl = useMemo(() => buildSealMarkerDataUrl(color, state), [color, state]);

  return (
    <Marker
      position={location.coords}
      icon={{
        url: iconUrl,
        scaledSize: new google.maps.Size(size, size),
        anchor: new google.maps.Point(size / 2, size / 2 + 4),
      }}
      animation={state === 'current' ? google.maps.Animation.BOUNCE : undefined}
      zIndex={state === 'current' ? 20 : 5}
      onClick={() => onClick(location)}
    />
  );
}
