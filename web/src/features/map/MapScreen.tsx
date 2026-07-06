import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { HUD } from '@/components/HUD';
import { Texture } from '@/components/Texture';
import { Dock } from '@/components/Dock';
import { FeatureCoachMarks } from '@/components/FeatureCoachMarks';
import { useProgressStore } from '@/store/progressStore';
import { getLocation, getRestoredLocations } from '@/lib/routeHelpers';
import type { Location } from '@/data/route.config';
import { sealOptions } from '@/features/onboarding/seals';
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
  const { teamId, teamName, passcode, sealId, currentStopId, solvedLocationIds, cleanTileIndexes, collectedLetterIndexes } =
    useProgressStore();
  const [selected, setSelected] = useState<Location | null>(null);
  const [navigatingTo, setNavigatingTo] = useState<Location | null>(null);
  const playerPosition = usePlayerLocation();

  const seal = sealOptions.find((s) => s.id === sealId) ?? sealOptions[0];

  const target = useMemo(() => (currentStopId ? getLocation(currentStopId) : undefined), [currentStopId]);
  const restored = useMemo(() => getRestoredLocations(solvedLocationIds), [solvedLocationIds]);

  if (!teamId) return <Navigate to="/onboarding" replace />;

  function openLocation(location: Location) {
    setSelected(location);
  }

  function handleNavigate() {
    if (!selected) return;
    setNavigatingTo(selected);
    setSelected(null); // close the sheet so the map + route are visible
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
            <LocationMarker key={location.id} location={location} state="restored" onClick={openLocation} sealColor={seal.color} />
          ))}

          {target && <LocationMarker key={target.id} location={target} state="current" onClick={openLocation} sealColor={seal.color} />}

          {/* NavPanel must stay a descendant of <Map> — it uses useMap()/useMapsLibrary() from context. */}
          <AnimatePresence>
            {!selected && navigatingTo && (
              <NavPanel
                origin={playerPosition}
                destination={navigatingTo.coords}
                destinationName={navigatingTo.name}
                onOpenDetails={() => setSelected(navigatingTo)}
                onClose={() => setNavigatingTo(null)}
              />
            )}
          </AnimatePresence>
        </ThemedMap>
      </MapProvider>

      <Texture />

      <HUD
        targetName={target?.name}
        teamName={teamName}
        passcode={passcode}
        tilesClean={cleanTileIndexes.length}
        tilesTotal={TOTAL_TILES}
        lettersCollected={collectedLetterIndexes.length}
        lettersTotal={TOTAL_LETTERS}
        onOpenMosaic={() => navigate('/tracker/mosaic')}
        onOpenElixir={() => navigate('/tracker/elixir')}
      />

      <AnimatePresence>
        {selected && (
          <LocationSheet
            location={selected}
            mode={selected.id === target?.id ? 'active' : 'restored'}
            onClose={() => setSelected(null)}
            onNavigate={handleNavigate}
            onArrive={handleArrive}
          />
        )}
      </AnimatePresence>

      {/* Hidden while the sheet or nav panel occupy the same bottom-of-screen real estate. */}
      {!selected && !navigatingTo && <Dock />}
      {!selected && !navigatingTo && <FeatureCoachMarks />}
    </div>
  );
}
