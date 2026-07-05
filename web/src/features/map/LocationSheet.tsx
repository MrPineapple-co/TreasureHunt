import { useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/Button';
import { Typewriter } from '@/components/Typewriter';
import type { Location } from '@/data/route.config';

interface LocationSheetProps {
  location: Location | null;
  /** 'active' = the team's current target (Navigate/I'm here actions). 'restored' = already solved (read-only). */
  mode: 'active' | 'restored';
  onClose: () => void;
  onNavigate: () => void;
  onArrive: () => void;
}

export function LocationSheet({ location, mode, onClose, onNavigate, onArrive }: LocationSheetProps) {
  const [skip, setSkip] = useState(false);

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
            {mode === 'active' ? (
              <div onClick={() => setSkip(true)}>
                <Typewriter
                  key={location.id}
                  lines={[location.blurb]}
                  skip={skip}
                  className="mt-1"
                  lineClassName="text-base italic text-ink-600"
                />
              </div>
            ) : (
              <p className="mt-1 text-base italic text-ink-600">{location.blurb}</p>
            )}
          </div>
          {mode === 'active' && (
            <div className="flex gap-3">
              <Button variant="ghost" fullWidth onClick={onNavigate}>
                Navigate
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
