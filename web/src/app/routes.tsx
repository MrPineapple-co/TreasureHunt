import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useProgressStore } from '@/store/progressStore';
import { hasSeen } from '@/lib/seenFlags';

// Route-level code splitting — each screen (and the map/puzzle chunks it
// pulls in) only downloads when the player actually navigates there.
const IntroScreen = lazy(() => import('@/features/intro/IntroScreen').then((m) => ({ default: m.IntroScreen })));
const OnboardingScreen = lazy(() => import('@/features/onboarding/OnboardingScreen').then((m) => ({ default: m.OnboardingScreen })));
const MapScreen = lazy(() => import('@/features/map/MapScreen').then((m) => ({ default: m.MapScreen })));
const JournalScreen = lazy(() => import('@/features/journal/JournalScreen').then((m) => ({ default: m.JournalScreen })));
const PuzzleHost = lazy(() => import('@/features/puzzles/PuzzleHost').then((m) => ({ default: m.PuzzleHost })));
const MosaicScreen = lazy(() => import('@/features/tracker/MosaicScreen').then((m) => ({ default: m.MosaicScreen })));
const ElixirScreen = lazy(() => import('@/features/tracker/ElixirScreen').then((m) => ({ default: m.ElixirScreen })));
const FinaleScreen = lazy(() => import('@/features/finale/FinaleScreen').then((m) => ({ default: m.FinaleScreen })));
const EndingScreen = lazy(() => import('@/features/finale/EndingScreen').then((m) => ({ default: m.EndingScreen })));
const ScrapbookScreen = lazy(() => import('@/features/scrapbook/ScrapbookScreen').then((m) => ({ default: m.ScrapbookScreen })));
const LeaderboardScreen = lazy(() => import('@/features/leaderboard/LeaderboardScreen').then((m) => ({ default: m.LeaderboardScreen })));
const MonitorScreen = lazy(() => import('@/features/monitor/MonitorScreen').then((m) => ({ default: m.MonitorScreen })));
const DevScreen = lazy(() => import('@/features/dev/DevScreen').then((m) => ({ default: m.DevScreen })));

function RouteFallback() {
  return <div className="flex h-full items-center justify-center bg-parchment-100" />;
}

/** First run (no team yet, intro not seen) lands on the intro; everyone else skips straight to onboarding. */
function RootRedirect() {
  const teamId = useProgressStore((s) => s.teamId);
  if (!teamId && !hasSeen('intro')) return <Navigate to="/intro" replace />;
  return <Navigate to="/onboarding" replace />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/intro" element={<IntroScreen />} />
        <Route path="/onboarding" element={<OnboardingScreen />} />
        <Route path="/map" element={<MapScreen />} />
        <Route path="/journal" element={<JournalScreen />} />
        <Route path="/puzzle/:locationId" element={<PuzzleHost />} />
        <Route path="/tracker/mosaic" element={<MosaicScreen />} />
        <Route path="/tracker/elixir" element={<ElixirScreen />} />
        <Route path="/finale" element={<FinaleScreen />} />
        <Route path="/ending" element={<EndingScreen />} />
        <Route path="/scrapbook" element={<ScrapbookScreen />} />
        <Route path="/leaderboard" element={<LeaderboardScreen />} />
        {/* Not linked from anywhere — reach it directly with the ADMIN_KEY the server was started with. */}
        <Route path="/monitor" element={<MonitorScreen />} />
        {/* Dev-only puzzle jump list — guarded so it doesn't exist as a route in production builds. */}
        {import.meta.env.DEV && <Route path="/dev" element={<DevScreen />} />}
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    </Suspense>
  );
}
