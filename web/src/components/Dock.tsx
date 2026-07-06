import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';

function ScrollIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={active ? '#d4af5a' : 'currentColor'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4h11a2 2 0 0 1 2 2v13a1.5 1.5 0 0 1-3 0V6a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h1" />
      <path d="M4 7a2 2 0 0 1 2-2" />
      <path d="M8 9h7" />
      <path d="M8 12.5h7" />
      <path d="M8 16h4" />
    </svg>
  );
}

function CompassIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={active ? '#d4af5a' : 'currentColor'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M14.8 9.2 13.2 13.9a1 1 0 0 1-.6.6l-3.4 1.3 1.6-4.7a1 1 0 0 1 .6-.6z" />
    </svg>
  );
}

function PaintingIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={active ? '#d4af5a' : 'currentColor'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="4" width="17" height="14" rx="1.2" />
      <circle cx="8.5" cy="9" r="1.4" />
      <path d="m4 15.5 4.5-4 3 2.8 3-3.3 5.5 5" />
    </svg>
  );
}

function CameraIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={active ? '#d4af5a' : 'currentColor'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  );
}

function RibbonIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={active ? '#d4af5a' : 'currentColor'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.5 13.5-1.8 7 5.3-2.6 5.3 2.6-1.8-7" />
    </svg>
  );
}

const ITEMS = [
  { path: '/journal', label: 'Clues', Icon: ScrollIcon, revealed: false },
  { path: '/map', label: 'Map', Icon: CompassIcon, revealed: true },
  { path: '/tracker/mosaic', label: 'Painting', Icon: PaintingIcon, revealed: false },
  { path: '/scrapbook', label: 'Scrapbook', Icon: CameraIcon, revealed: true },
  { path: '/leaderboard', label: 'Ranks', Icon: RibbonIcon, revealed: false },
] as const;

/**
 * Floating bottom dock for hopping between the map, the clue journal, and
 * the restoration painting. Bare on first run — the Journal, Painting and
 * Ranks tabs stay hidden until the team has solved at least one stop, per
 * the progressive-disclosure pass (see FeatureCoachMarks).
 */
export function Dock() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const unlocked = useProgressStore((s) => s.solvedLocationIds.length > 0);
  const items = ITEMS.filter((item) => item.revealed || unlocked);

  return (
    <motion.nav
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.15 }}
      className="glass-panel safe-bottom fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-md px-2 py-2 shadow-raised"
    >
      {items.map(({ path, label, Icon }) => {
        const active = pathname === path;
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="flex flex-1 flex-col items-center gap-1 py-1 text-ink-600"
            aria-current={active ? 'page' : undefined}
          >
            <Icon active={active} />
            <span className={['text-[10px] uppercase tracking-widest', active ? 'text-gold-600' : 'text-ink-500'].join(' ')}>
              {label}
            </span>
          </button>
        );
      })}
    </motion.nav>
  );
}
