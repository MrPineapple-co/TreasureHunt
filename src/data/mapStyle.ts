/**
 * Custom Google Maps JS style: parchment/sepia land, muted-teal water, amber
 * roads, and hidden default POI/transit clutter so our own markers dominate.
 *
 * This is a one-line swap point — the owner can drop in a refined JSON
 * export from https://mapstyle.withgoogle.com/ and replace the array below
 * without touching any component code (see features/map/ThemedMap.tsx).
 */
export const mapStyle: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#f0e4c8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f8f1e2' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5c4a35' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },

  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },

  { featureType: 'administrative', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },

  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#f0e4c8' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#e4d3a8' }] },

  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#d4af5a' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#b8913e' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#c99a3f' }] },
  { featureType: 'road.local', elementType: 'geometry', stylers: [{ color: '#dcc48e' }] },

  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#4f7f7a' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#2a4643' }] },
];
