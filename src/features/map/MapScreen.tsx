import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { HUD } from '@/components/HUD';
import { Texture } from '@/components/Texture';
import { useProgressStore } from '@/store/progressStore';
import { resolveTeamRoute, getCurrentTarget, getRestoredLocations } from '@/lib/routeHelpers';
import type { Location } from '@/data/route.config';
import { MapProvider } from './MapProvider';
import { ThemedMap } from './ThemedMap';
import { PlayerMarker } from './PlayerMarker';
import { LocationMarker } from './LocationMarker';
import { LocationSheet } from './LocationSheet';
import { NavPanel } from './NavPanel';
import { usePlayerLocation } from './usePlayerLocation';

const SCARBOROUGH_CENTER = { lat: 54.2795, lng: -0.4009 };
const TOTAL_TILES = 8;
const TOTAL_LETTERS = 6;

export function MapScreen() {
  const navigate = useNavigate();
  const { teamId, solvedLocationIds, cleanTileIndexes, collectedLetters } = useProgressStore();
  const [selected, setSelected] = useState<Location | null>(null);
  const [navigating, setNavigating] = useState(false);
  const playerPosition = usePlayerLocation();

  const route = useMemo(() => (teamId ? resolveTeamRoute(teamId) : null), [teamId]);
  const target = useMemo(
    () => (route ? getCurrentTarget(route, solvedLocationIds, cleanTileIndexes.length) : undefined),
    [route, solvedLocationIds, cleanTileIndexes.length],
  );
  const restored = useMemo(
    () => (route ? getRestoredLocations(route, solvedLocationIds) : []),
    [route, solvedLocationIds],
  );

  if (!teamId) return <Navigate to="/onboarding" replace />;

  function openLocation(location: Location) {
    setNavigating(false);
    setSelected(location);
  }

  function handleArrive() {
    if (!selected) return;
    if (selected.id === 'spa') {
      navigate('/finale');
      return;
    }
    navigate(`/puzzle/${selected.id}`);
  }

  return (
    <div className="relative h-full w-full">
      <MapProvider>
        <ThemedMap center={target?.coords ?? SCARBOROUGH_CENTER} zoom={16}>
          {playerPosition && <PlayerMarker position={playerPosition} />}

          {restored.map((location) => (
            <LocationMarker key={location.id} location={location} state="restored" onClick={openLocation} />
          ))}

          {target && <LocationMarker key={target.id} location={target} state="current" onClick={openLocation} />}

          {navigating && selected && (
            <NavPanel origin={playerPosition} destination={selected.coords} destinationName={selected.name} />
          )}
        </ThemedMap>
      </MapProvider>

      <Texture />

      <HUD
        targetName={target?.name}
        tilesClean={cleanTileIndexes.length}
        tilesTotal={TOTAL_TILES}
        lettersCollected={collectedLetters.length}
        lettersTotal={TOTAL_LETTERS}
        onOpenMosaic={() => navigate('/tracker/mosaic')}
        onOpenElixir={() => navigate('/tracker/elixir')}
      />

      <AnimatePresence>
        {selected && (
          <LocationSheet
            location={selected}
            mode={selected.id === target?.id ? 'active' : 'restored'}
            onClose={() => {
              setSelected(null);
              setNavigating(false);
            }}
            onNavigate={() => setNavigating(true)}
            onArrive={handleArrive}
            navigating={navigating}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
