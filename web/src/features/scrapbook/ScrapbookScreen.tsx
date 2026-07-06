import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';
import { scrapbookStore, type ScrapbookEntry } from '@/services/scrapbookStore';
import { getLocation } from '@/lib/routeHelpers';
import { exportScrapbookPdf } from '@/lib/scrapbookPdf';
import { sealOptions } from '@/features/onboarding/seals';
import { Texture } from '@/components/Texture';
import { Button } from '@/components/Button';
import { Dock } from '@/components/Dock';

export function ScrapbookScreen() {
  const navigate = useNavigate();
  const playerId = useProgressStore((s) => s.playerId);
  const teamName = useProgressStore((s) => s.teamName);
  const sealId = useProgressStore((s) => s.sealId);
  const [entries, setEntries] = useState<ScrapbookEntry[]>([]);
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);

  const seal = sealOptions.find((s) => s.id === sealId) ?? sealOptions[0];

  useEffect(() => {
    if (!playerId) return;
    void scrapbookStore.list(playerId).then(setEntries);
  }, [playerId]);

  const photoUrls = useMemo(() => entries.map((e) => URL.createObjectURL(e.photo)), [entries]);
  useEffect(() => () => photoUrls.forEach((url) => URL.revokeObjectURL(url)), [photoUrls]);

  async function handleExport() {
    if (!teamName || entries.length === 0) return;
    setExporting(true);
    try {
      const pdfEntries = entries.map((entry) => {
        const location = getLocation(entry.locationId);
        return { name: location?.name ?? entry.locationId, caption: location?.blurb ?? '', photo: entry.photo };
      });
      await exportScrapbookPdf(teamName, seal.color, pdfEntries);
    } finally {
      setExporting(false);
    }
  }

  const current = entries[page];
  const currentLocation = current ? getLocation(current.locationId) : undefined;

  return (
    <div className="relative flex h-full flex-col bg-parchment-100">
      <Texture />

      <header className="safe-top z-10 flex items-center gap-3 px-4 py-3">
        <button
          onClick={() => navigate('/map')}
          aria-label="Back to map"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50 shadow-card"
        >
          <span className="text-ink-700">←</span>
        </button>
        <h1 className="font-display text-2xl text-ink-900">Your Scrapbook</h1>
      </header>

      <main className="z-10 flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-28">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <svg
              viewBox="0 0 24 24"
              width={40}
              height={40}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-ink-400/50"
            >
              <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
              <circle cx="12" cy="13" r="3.2" />
            </svg>
            <p className="max-w-xs text-sm italic text-ink-500">
              Nothing here yet. Solving certain stops offers a quiet chance to add one — look for the camera prompt.
            </p>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ rotateY: 40, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: -40, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="w-full max-w-sm space-y-3 rounded-md border border-gold-400/30 bg-parchment-50 p-4 text-center shadow-card"
                style={{ perspective: 800 }}
              >
                <img src={photoUrls[page]} alt="" className="mx-auto h-64 w-full rounded-md object-cover shadow-card" />
                <h2 className="font-display text-lg text-ink-900">{currentLocation?.name ?? 'Unknown stop'}</h2>
                {currentLocation && <p className="text-sm italic text-ink-600">{currentLocation.blurb}</p>}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="text-sm uppercase tracking-widest text-oxblood-600 underline underline-offset-2 disabled:opacity-30"
              >
                Previous
              </button>
              <span className="text-xs text-ink-500">
                {page + 1} / {entries.length}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(entries.length - 1, p + 1))}
                disabled={page === entries.length - 1}
                className="text-sm uppercase tracking-widest text-oxblood-600 underline underline-offset-2 disabled:opacity-30"
              >
                Next
              </button>
            </div>

            <Button variant="secondary" onClick={handleExport} disabled={exporting}>
              {exporting ? 'Preparing…' : 'Download scrapbook (PDF)'}
            </Button>
          </>
        )}
      </main>

      <Dock />
    </div>
  );
}
