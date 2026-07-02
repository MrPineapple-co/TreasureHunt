import type { ReactNode } from 'react';
import { Map } from '@vis.gl/react-google-maps';
import type { LatLng } from '@/data/route.config';
import { mapStyle } from '@/data/mapStyle';

interface ThemedMapProps {
  center: LatLng;
  zoom?: number;
  children?: ReactNode;
}

/** Full-bleed, chrome-free themed map. Custom style + hidden default UI so our own markers/HUD dominate. */
export function ThemedMap({ center, zoom = 16, children }: ThemedMapProps) {
  return (
    <Map
      defaultCenter={center}
      defaultZoom={zoom}
      styles={mapStyle}
      disableDefaultUI
      gestureHandling="greedy"
      clickableIcons={false}
      keyboardShortcuts={false}
      className="h-full w-full"
    >
      {children}
    </Map>
  );
}
