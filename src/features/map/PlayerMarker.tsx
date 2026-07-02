import { Marker } from '@vis.gl/react-google-maps';
import type { LatLng } from '@/data/route.config';

const DOT_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#4f7f7a" opacity="0.25"/><circle cx="16" cy="16" r="7" fill="#3b615d" stroke="#f8f1e2" stroke-width="2.5"/></svg>',
  );

/** Uses classic Marker (not AdvancedMarker) — see LocationMarker.tsx for why. */
export function PlayerMarker({ position }: { position: LatLng }) {
  return (
    <Marker
      position={position}
      icon={{
        url: DOT_SVG,
        scaledSize: new google.maps.Size(32, 32),
        anchor: new google.maps.Point(16, 16),
      }}
      zIndex={10}
      clickable={false}
    />
  );
}
