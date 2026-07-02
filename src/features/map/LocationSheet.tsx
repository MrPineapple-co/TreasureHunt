import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/Button';
import type { Location } from '@/data/route.config';

interface LocationSheetProps {
  location: Location | null;
  /** 'active' = the team's current target (Navigate/I'm here actions). 'restored' = already solved (read-only). */
  mode: 'active' | 'restored';
  onClose: () => void;
  onNavigate: () => void;
  onArrive: () => void;
  navigating: boolean;
}

export function LocationSheet({ location, mode, onClose, onNavigate, onArrive, navigating }: LocationSheetProps) {
  return (
    <Sheet open={location !== null} onClose={onClose}>
      {location && (
        <div className="space-y-5">
          <div>
            {mode === 'restored' && (
              <span className="mb-1 inline-block rounded-full bg-gold-400/30 px-2 py-0.5 text-[10px] uppercase tracking-widest text-gold-600">
                Restored
              </span>
            )}
            <h2 className="font-display text-2xl text-ink-900">{location.name}</h2>
            <p className="mt-1 text-base italic text-ink-600">{location.blurb}</p>
          </div>
          {mode === 'active' && (
            <div className="flex gap-3">
              <Button variant="ghost" fullWidth onClick={onNavigate}>
                {navigating ? 'Navigating…' : 'Navigate'}
              </Button>
              <Button variant="primary" fullWidth onClick={onArrive}>
                I&rsquo;m here — start
              </Button>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}
