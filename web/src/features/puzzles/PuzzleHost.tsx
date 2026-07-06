import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getLocation } from '@/lib/routeHelpers';
import { puzzles } from '@/data/route.config';
import { isCorrectAnswer } from '@/lib/answer';
import { formatDistance } from '@/lib/geo';
import { haptics } from '@/lib/haptics';
import { playUnlockChime } from '@/lib/sound';
import { useProgressStore } from '@/store/progressStore';
import { Button } from '@/components/Button';
import { Texture } from '@/components/Texture';
import { Typewriter } from '@/components/Typewriter';
import { RewardCard } from '@/components/RewardCard';
import { hasSeen, markSeen } from '@/lib/seenFlags';
import { puzzleRegistry } from './registry';
import { AnswerForm } from './types/shared/AnswerForm';
import { useGeofence } from './useGeofence';
import { PhotoCapture } from '@/features/scrapbook/PhotoCapture';
import { scrapbookStore } from '@/services/scrapbookStore';
import { Mosaic } from '@/features/tracker/Mosaic';
import { Elixir } from '@/features/tracker/Elixir';

/** Puzzle grain washes out fine image detail — keep it only for puzzles with no picture to read. */
const IMAGE_PUZZLE_TYPES = new Set(['jigsaw', 'photo', 'tapImage', 'emblemOrder', 'observe']);

type Stage = 'puzzle' | 'followUp' | 'done';

export function PuzzleHost() {
  const { locationId } = useParams<{ locationId: string }>();
  const navigate = useNavigate();
  const submitAnswer = useProgressStore((s) => s.submitAnswer);
  const playerId = useProgressStore((s) => s.playerId);
  const cleanTileIndexes = useProgressStore((s) => s.cleanTileIndexes);
  const collectedLetterIndexes = useProgressStore((s) => s.collectedLetterIndexes);

  const [stage, setStage] = useState<Stage>('puzzle');
  const [mainValue, setMainValue] = useState<string | null>(null);
  const [hintIndex, setHintIndex] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [photoSaved, setPhotoSaved] = useState(false);
  const [storySkip, setStorySkip] = useState(false);
  const [showReward, setShowReward] = useState(false);
  // Snapshot of tile/letter state right before this solve — lets the reveal
  // animate only the one piece/letter that just changed, not the whole board.
  const [preSolveTiles, setPreSolveTiles] = useState<number[] | null>(null);
  const [preSolveLetters, setPreSolveLetters] = useState<number[] | null>(null);

  const location = locationId ? getLocation(locationId) : undefined;
  const puzzle = location ? puzzles.find((p) => p.id === location.puzzleId) : undefined;
  const geofence = useGeofence(location);

  useEffect(() => {
    if (!location?.reward || location.reward.showOn !== 'arrival' || !geofence.withinRange) return;
    const key = `reward-${location.id}`;
    if (hasSeen(key)) return;
    markSeen(key);
    setShowReward(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.id, geofence.withinRange]);

  if (!location || !puzzle) {
    return (
      <div className="flex h-full items-center justify-center bg-parchment-100 p-8 text-center">
        <p className="text-ink-600">Unknown location or puzzle.</p>
      </div>
    );
  }

  const PuzzleComponent = puzzleRegistry[puzzle.type];

  function shake() {
    haptics.error();
    setWrong(true);
    setTimeout(() => setWrong(false), 500);
  }

  async function finish(main: string, followUp?: string) {
    if (submitting) return; // guards against a double-tap (or slow-connection double-submit) re-sending after a real success
    setSubmitting(true);
    setError(null);
    const { cleanTileIndexes: tilesBefore, collectedLetterIndexes: lettersBefore } = useProgressStore.getState();
    try {
      const result = await submitAnswer(location!.id, main, followUp);
      if (result.ok) {
        setPreSolveTiles(tilesBefore);
        setPreSolveLetters(lettersBefore);
        haptics.unlock();
        playUnlockChime();
        if (location!.reward && location!.reward.showOn !== 'arrival') {
          const key = `reward-${location!.id}`;
          if (!hasSeen(key)) {
            markSeen(key);
            setShowReward(true);
          }
        }
        setStage('done');
      } else {
        setError(result.error);
        shake();
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handlePuzzleSubmit(value: string) {
    if (submitting) return;
    if (!isCorrectAnswer(value, puzzle!.answer)) {
      shake();
      return;
    }
    if (puzzle!.followUpQuestion) {
      setMainValue(value);
      setStage('followUp');
      return;
    }
    void finish(value);
  }

  function handleFollowUpSubmit(value: string) {
    if (submitting) return;
    const followUp = puzzle!.followUpQuestion!;
    if (!isCorrectAnswer(value, followUp.answer)) {
      shake();
      return;
    }
    void finish(mainValue!, value);
  }

  async function handleScrapbookPhoto(photo: Blob) {
    if (!playerId) return;
    await scrapbookStore.add(playerId, location!.id, photo);
    setPhotoSaved(true);
  }

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-parchment-100">
      <Texture grain={!IMAGE_PUZZLE_TYPES.has(puzzle.type)} />

      <header className="safe-top z-10 flex items-center gap-3 px-4 py-3">
        <button
          onClick={() => navigate('/map')}
          aria-label="Back to map"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-parchment-50 shadow-card"
        >
          <span className="text-ink-700">←</span>
        </button>
        <h1 className="font-display text-xl text-ink-900">{location.name}</h1>
      </header>

      <motion.main
        animate={wrong ? { x: [0, -10, 10, -8, 8, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="z-10 flex-1 space-y-6 px-6 pb-10"
      >
        {!geofence.withinRange ? (
          <div className="space-y-3 text-center" onClick={() => setStorySkip(true)}>
            <Typewriter
              key={location.id}
              lines={[location.blurb]}
              skip={storySkip}
              lineClassName="text-lg italic text-ink-700"
            />
            <div className="rounded-md border border-ink-400/30 bg-parchment-50 p-4">
              <p className="font-display text-2xl text-oxblood-600">
                {geofence.distanceMeters !== null ? formatDistance(geofence.distanceMeters) : 'No location yet'}
              </p>
              <p className="mt-1 text-sm text-ink-600">
                {geofence.distanceMeters !== null
                  ? 'Get closer to unlock this stop.'
                  : 'Turn on location access to unlock this stop.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            {stage === 'puzzle' && (
              <>
                {location.reward?.showOn === 'arrival' && showReward && (
                  <RewardCard title={location.reward.title} body={location.reward.body} image={location.reward.image} />
                )}
                <div onClick={() => setStorySkip(true)}>
                  <Typewriter
                    key={location.id}
                    lines={[location.blurb]}
                    skip={storySkip}
                    className="text-center"
                    lineClassName="text-base italic text-ink-500"
                  />
                </div>
                <p className="text-center text-lg italic text-ink-700">{puzzle.prompt}</p>
                <PuzzleComponent puzzle={puzzle} onSubmit={handlePuzzleSubmit} />
              </>
            )}

            {stage === 'followUp' && (
              <>
                {puzzle.type === 'jigsaw' && typeof puzzle.data.image === 'string' && (
                  <img
                    src={puzzle.data.image}
                    alt="Restored"
                    className="mx-auto w-full max-w-md rounded-md object-contain shadow-card"
                  />
                )}
                <p className="text-center text-lg italic text-ink-700">{puzzle.followUpQuestion!.prompt}</p>
                <AnswerForm onSubmit={handleFollowUpSubmit} disabled={submitting} />
              </>
            )}

            {(wrong || error) && <p className="text-center text-sm text-oxblood-600">{error ?? 'Not quite. Try again.'}</p>}
          </>
        )}

        {geofence.withinRange && stage !== 'done' && (
          <div className="space-y-2 border-t border-ink-400/20 pt-4">
            {puzzle.hints.slice(0, hintIndex).map((hint, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-md bg-gold-300/20 px-3 py-2 text-sm text-ink-700"
              >
                {hint}
              </motion.p>
            ))}
            {hintIndex < puzzle.hints.length && (
              <button
                onClick={() => setHintIndex((i) => i + 1)}
                className="text-xs uppercase tracking-widest text-oxblood-600 underline underline-offset-2"
              >
                {hintIndex === 0 ? 'Need a hint?' : 'Another hint'}
              </button>
            )}
          </div>
        )}
      </motion.main>

      <AnimatePresence>
        {stage === 'done' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-ink-900/90"
          >
            {/* min-h-full (not h-full + justify-center on the scroll container itself) so
                content taller than the screen stays scrollable instead of having its top
                clipped — a flexbox quirk when centering overflowing content directly in
                the scrolling element. */}
            <div className="flex min-h-full flex-col items-center justify-center gap-6 px-8 py-8 text-center">
              <motion.img
                src="/assets/brand/wax-seal.svg"
                alt=""
                width={88}
                height={88}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              />
              <h2 className="text-gold-shine-dark font-display text-3xl">Restored</h2>

              {preSolveTiles && location.tileIndex >= 0 && (
                <div className="w-full max-w-[220px]">
                  <Mosaic cleanTileIndexes={cleanTileIndexes} previousCleanTileIndexes={preSolveTiles} />
                </div>
              )}

              {location.letterIndex !== undefined && preSolveLetters && (
                <Elixir collectedLetterIndexes={collectedLetterIndexes} previousLetterIndexes={preSolveLetters} />
              )}

              {location.reward && location.reward.showOn !== 'arrival' && showReward && (
                <RewardCard title={location.reward.title} body={location.reward.body} image={location.reward.image} />
              )}

              {location.scrapbookStep && !photoSaved && (
                <PhotoCapture prompt={location.scrapbookStep.prompt} onCaptured={handleScrapbookPhoto} />
              )}
              {location.scrapbookStep && photoSaved && (
                <p className="text-sm text-gold-300">Saved to your scrapbook.</p>
              )}

              <Button variant="secondary" onClick={() => navigate('/map')}>
                Continue
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
