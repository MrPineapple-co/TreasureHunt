import { Marker } from '@vis.gl/react-google-maps';
import type { Location } from '@/data/route.config';
import type { SealState } from '@/components/SealIcon';

interface LocationMarkerProps {
  location: Location;
  state: Exclude<SealState, 'locked'>; // locked markers are never rendered — see MapScreen
  onClick: (location: Location) => void;
}

const SEAL_SRC: Record<Exclude<SealState, 'locked'>, string> = {
  current: '/assets/markers/seal-current.svg',
  restored: '/assets/markers/seal-restored.svg',
};

/**
 * Classic google.maps.Marker rather than AdvancedMarker: AdvancedMarker
 * needs a Cloud Console Map ID to render at all, and a Map ID makes Google
 * ignore our inline data/mapStyle.ts JSON — which the brief calls for
 * instead. Marker works with inline styles and needs no extra GCP setup.
 */
export function LocationMarker({ location, state, onClick }: LocationMarkerProps) {
  const size = state === 'current' ? 48 : 36;

  return (
    <Marker
      position={location.coords}
      icon={{
        url: SEAL_SRC[state],
        scaledSize: new google.maps.Size(size, size),
        anchor: new google.maps.Point(size / 2, size / 2),
      }}
      animation={state === 'current' ? google.maps.Animation.BOUNCE : undefined}
      zIndex={state === 'current' ? 20 : 5}
      onClick={() => onClick(location)}
    />
  );
}
