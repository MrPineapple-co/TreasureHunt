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

  function goPrev() {
    setPage((p) => Math.max(0, p - 1));
  }
  function goNext() {
    setPage((p) => Math.min(entries.length - 1, p + 1));
  }

  const SWIPE_THRESHOLD_PX = 60;

  return (
    <div className="relative flex h-full flex-col bg-parchment-100">
      {/* Grain uses mix-blend-mode: multiply across the whole screen, which visibly
          dulls the photo underneath — same tradeoff PuzzleHost avoids for image
          puzzles. Vignette alone doesn't wash out the photo the same way. */}
      <Texture grain={false} />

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

      {/* overflow-y-auto lives on this element; centering (min-h-full, not h-full)
          lives on the inner div instead of here — centering overflowing content
          directly in the scrolling element clips its top and makes it
          unreachable via scroll, a common flexbox gotcha. */}
      <main className="z-10 flex-1 overflow-y-auto px-6 pb-28">
        <div className="flex min-h-full flex-col items-center justify-center gap-4">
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
                  drag={entries.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.15}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -SWIPE_THRESHOLD_PX) goNext();
                    else if (info.offset.x > SWIPE_THRESHOLD_PX) goPrev();
                  }}
                  className="w-full max-w-sm cursor-grab space-y-3 rounded-md border border-gold-400/30 bg-parchment-50 p-4 text-center shadow-card active:cursor-grabbing"
                  style={{ perspective: 800, touchAction: 'pan-y' }}
                >
                  <img
                    src={photoUrls[page]}
                    alt=""
                    draggable={false}
                    className="mx-auto h-64 w-full rounded-md object-cover shadow-card"
                  />
                  <h2 className="font-display text-lg text-ink-900">{currentLocation?.name ?? 'Unknown stop'}</h2>
                  {currentLocation && <p className="text-sm italic text-ink-600">{currentLocation.blurb}</p>}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-4">
                <button
                  onClick={goPrev}
                  disabled={page === 0}
                  aria-label="Previous photo"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-parchment-50 text-lg text-oxblood-600 shadow-card disabled:opacity-30"
                >
                  ‹
                </button>
                <span className="text-xs text-ink-500">
                  {page + 1} / {entries.length}
                </span>
                <button
                  onClick={goNext}
                  disabled={page === entries.length - 1}
                  aria-label="Next photo"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-parchment-50 text-lg text-oxblood-600 shadow-card disabled:opacity-30"
                >
                  ›
                </button>
              </div>

              <Button variant="secondary" onClick={handleExport} disabled={exporting}>
                {exporting ? 'Preparing…' : 'Download scrapbook (PDF)'}
              </Button>
            </>
          )}
        </div>
      </main>

      <Dock />
    </div>
  );
}
