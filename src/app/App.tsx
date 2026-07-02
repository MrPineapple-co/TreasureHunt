import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useProgressStore } from '@/store/progressStore';
import { AppRoutes } from './routes';

export function App() {
  const hydrate = useProgressStore((s) => s.hydrate);
  const hydrated = useProgressStore((s) => s.hydrated);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (!hydrated) {
    return <div className="h-full w-full bg-parchment-100" />;
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="h-full w-full">
        <AppRoutes />
      </div>
    </BrowserRouter>
  );
}
