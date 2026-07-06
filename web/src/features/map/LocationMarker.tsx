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

// The phone booth stop gets its own glyph instead of the generic shell seal,
// so it reads instantly as "the T9 stop" at a glance. Portrait asset, so it
// keeps its own aspect ratio rather than being squashed into a square.
const PHONE_MARKER_URL = '/assets/puzzles/Phonebooths.png';
const PHONE_MARKER_ASPECT = 1600 / 2204;

/**
 * Classic google.maps.Marker rather than AdvancedMarker: AdvancedMarker
 * needs a Cloud Console Map ID to render at all, and a Map ID makes Google
 * ignore our inline data/mapStyle.ts JSON — which the brief calls for
 * instead. Marker works with inline styles and needs no extra GCP setup.
 */
export function LocationMarker({ location, state, onClick, sealColor }: LocationMarkerProps) {
  const size = state === 'current' ? 50 : 38;
  const isPhone = location.id === 'phone';
  const color = resolveMarkerColor(location.id, sealColor);
  const iconUrl = useMemo(
    () => (isPhone ? PHONE_MARKER_URL : buildSealMarkerDataUrl(color, state)),
    [isPhone, color, state],
  );
  const width = isPhone ? Math.round(size * PHONE_MARKER_ASPECT) : size;

  return (
    <Marker
      position={location.coords}
      icon={{
        url: iconUrl,
        scaledSize: new google.maps.Size(width, size),
        anchor: new google.maps.Point(width / 2, size / 2 + 4),
      }}
      animation={state === 'current' ? google.maps.Animation.BOUNCE : undefined}
      zIndex={state === 'current' ? 20 : 5}
      onClick={() => onClick(location)}
    />
  );
}
