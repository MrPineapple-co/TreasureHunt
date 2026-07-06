import type { ReactNode } from 'react';
import { Button } from '@/components/Button';
import { useAdminKey } from '@/lib/useAdminKey';

interface AdminGateProps {
  title: string;
  children: (authedKey: string) => ReactNode;
}

/** Blocks a screen behind the organizer's ADMIN_KEY until unlocked for this tab session. */
export function AdminGate({ title, children }: AdminGateProps) {
  const { adminKey, setAdminKey, authedKey, unlock, error, checking } = useAdminKey();

  if (!authedKey) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-ink-900 px-8 text-center">
        <h1 className="font-display text-2xl text-parchment-50">{title}</h1>
        <input
          type="password"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          placeholder="Admin key"
          autoComplete="off"
          className="w-full max-w-xs rounded-md border border-parchment-100/30 bg-transparent px-4 py-3 text-center text-parchment-50 placeholder:text-parchment-100/40 focus:border-gold-400 focus:outline-none"
        />
        {error && <p className="text-sm text-oxblood-400">{error}</p>}
        <Button variant="secondary" onClick={unlock} disabled={checking || !adminKey}>
          {checking ? 'Checking…' : 'Unlock'}
        </Button>
      </div>
    );
  }

  return <>{children(authedKey)}</>;
}
