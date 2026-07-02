import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Route-level code splitting — each screen (and the map/puzzle chunks it
// pulls in) only downloads when the player actually navigates there.
const OnboardingScreen = lazy(() => import('@/features/onboarding/OnboardingScreen').then((m) => ({ default: m.OnboardingScreen })));
const MapScreen = lazy(() => import('@/features/map/MapScreen').then((m) => ({ default: m.MapScreen })));
const PuzzleHost = lazy(() => import('@/features/puzzles/PuzzleHost').then((m) => ({ default: m.PuzzleHost })));
const MosaicScreen = lazy(() => import('@/features/tracker/MosaicScreen').then((m) => ({ default: m.MosaicScreen })));
const ElixirScreen = lazy(() => import('@/features/tracker/ElixirScreen').then((m) => ({ default: m.ElixirScreen })));
const FinaleScreen = lazy(() => import('@/features/finale/FinaleScreen').then((m) => ({ default: m.FinaleScreen })));
const EndingScreen = lazy(() => import('@/features/finale/EndingScreen').then((m) => ({ default: m.EndingScreen })));

function RouteFallback() {
  return <div className="flex h-full items-center justify-center bg-parchment-100" />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
        <Route path="/onboarding" element={<OnboardingScreen />} />
        <Route path="/map" element={<MapScreen />} />
        <Route path="/puzzle/:locationId" element={<PuzzleHost />} />
        <Route path="/tracker/mosaic" element={<MosaicScreen />} />
        <Route path="/tracker/elixir" element={<ElixirScreen />} />
        <Route path="/finale" element={<FinaleScreen />} />
        <Route path="/ending" element={<EndingScreen />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    </Suspense>
  );
}
