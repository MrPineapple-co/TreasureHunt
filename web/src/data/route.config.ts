/**
 * =============================================================================
 * THE EDITABLE CONTENT FILE
 * =============================================================================
 * Everything a non-developer needs to change the hunt — stop order, clue
 * text, puzzle answers, hints, which mosaic tile/letter each stop awards —
 * lives in this one file. Nothing here is hardcoded into a component.
 *
 * To add or edit a stop:
 *   1. Add/edit an entry in `puzzles` with a unique `id`.
 *   2. Add/edit an entry in `locations` that points at that puzzle via
 *      `puzzleId`, and set its `tileIndex` (0-7, which mosaic tile it
 *      cleans) and optional `letter` (which ELIXIR letter it awards).
 *   3. Chain the reveal order with `unlockedBy`: a location stays hidden on
 *      the map until the location named in `unlockedBy` has been solved.
 *   4. Add the location's `id` to each team's `orderedLocationIds` in
 *      `teams` below, in the order that team should encounter it.
 *
 * All puzzle answers are compared case- and whitespace-insensitively (see
 * lib/answer.ts), so "grand hotel" and "GRAND HOTEL" both work.
 *
 * HOW TO GET COORDS FOR A REAL LOCATION:
 *   1. Open the place in Google Maps (search it, or right-click the exact
 *      spot on the map).
 *   2. Right-click the pin (or the exact spot) and choose the top entry —
 *      it's the lat/lng, e.g. "54.283784, -0.401123". Clicking it copies it.
 *      (On mobile: long-press the spot, then tap the coordinates that pop
 *      up at the bottom to copy them.)
 *   3. Paste the two numbers into a location's `coords` below as
 *      `{ lat: 54.283784, lng: -0.401123 }` — first number is lat, second
 *      is lng. A shared Maps link like `.../@54.283,-0.401,17z` or one
 *      with `?q=54.283,-0.401` also has them embedded if that's easier.
 * =============================================================================
 */

export type LatLng = { lat: number; lng: number };

export type PuzzleType = 'jigsaw' | 't9' | 'photo' | 'observe' | 'tapImage' | 'clock' | 'stub';

export interface Puzzle {
  id: string;
  type: PuzzleType;
  /** Mara's prompt/clue text, shown above the puzzle UI. */
  prompt: string;
  /** Puzzle-specific payload — shape depends on `type`, see features/puzzles/types/*. */
  data: Record<string, unknown>;
  /** Normalized-compare against the player's input (case/space-insensitive). */
  answer: string;
  /** Escalating hint ladder — vaguest first, most direct last. */
  hints: string[];
  /** Optional text-answer gate shown after the minigame is solved (e.g. an on-site-only detail). */
  followUpQuestion?: {
    prompt: string;
    answer: string;
  };
}

export interface Location {
  id: string;
  name: string;
  /** Mara's in-character flavor text shown in the location bottom sheet. */
  blurb: string;
  coords: LatLng;
  puzzleId: string;
  /** Which mosaic tile (0..7) this stop cleans when solved. -1 = does not clean a tile (e.g. the finale). */
  tileIndex: number;
  /** ELIXIR letter awarded on solve, if any. Six of the eight stops award one. */
  letter?: string;
  /** Location id that must be solved before this marker is revealed on the map. Omit for the team's starting stop. */
  unlockedBy?: string;
  /**
   * Extra gate beyond `unlockedBy`: this many mosaic tiles must already be
   * clean before the marker unlocks. Used by the gallery, which needs the
   * other 7 field stops done first. Optional — most stops don't need it.
   */
  requiresTileCount?: number;
}

export interface TeamRoute {
  teamId: string;
  orderedLocationIds: string[];
  startIndex: number;
}

export interface HuntRoute {
  locations: Location[];
  teams: TeamRoute[];
  /** The word players unscramble from the six collected ELIXIR letters. */
  finalAnswer: string;
}

// -----------------------------------------------------------------------------
// PUZZLES
// -----------------------------------------------------------------------------
// TODO: real content — every prompt/answer/hint below is placeholder copy for
// the pre-beta mechanics test. Coordinates, images and answers are dummy.
export const puzzles: Puzzle[] = [
  {
    id: 'church-puzzle',
    type: 'jigsaw',
    prompt: 'The vestry window was shattered in the fire. Piece it back together, brass by brass.',
    data: {
      image: '/assets/puzzles/ChurchPuzzle.jpg',
      gridSize: 3,
    },
    answer: 'reassembled',
    hints: [
      'Start with the corner pieces — they only fit one way.',
      'The lead lines form a cross at the centre; work outward from there.',
      'Nearly there — check the two tiles in the bottom row, they\'re swapped.',
    ],
  },
  {
    id: 'station-puzzle',
    type: 'photo',
    prompt: 'Mara says the longest bench in England has watched every arrival since 1876. What does it see today?',
    data: {
      referenceImage: '/assets/puzzles/bench-historic.jpg', // TODO: real content
      compareImage: '/assets/puzzles/bench-now.jpg', // TODO: real content
    },
    answer: 'present',
    hints: [
      'Stand where the old photograph was taken.',
      'Look for what has NOT changed in a hundred years.',
      'The answer is simply what you are standing on: the "present".',
    ],
  },
  {
    id: 'phone-puzzle',
    type: 't9',
    // Decoding happens physically on-site: the booth's real dial pad has a
    // number scratched into it, and the team works out the word by cycling
    // through each digit's letters on the actual handset (G=4 R=7 A=2 N=6
    // D=3 H=4 O=6 T=8 E=3 L=5 -> "4726346835" -> GRANDHOTEL). The app only
    // needs the resulting word — see types/t9/T9.tsx's A-Z letter grid.
    prompt: 'The receiver still holds a number, pressed into the dust. Work the dial pad and decode where it rings.',
    data: {
      digits: '4726346835', // TODO: real content — the number actually scratched into the real booth's keypad
    },
    answer: 'GRANDHOTEL',
    hints: [
      'An old handset spells letters through its digits — press a key repeatedly to cycle G, H, I... like texting on a brick phone.',
      'The word starts with G.',
      'It\'s the name of your next stop, two words squashed into one: GRAND HOTEL.',
    ],
  },
  {
    id: 'mural-puzzle',
    type: 'tapImage',
    prompt: 'A face watches from the seafront wall. Tap the mural, then name the artist behind the brush.',
    data: {
      image: '/assets/puzzles/woodall.jpg', // TODO: real content
      hitRegion: { x: 0.3, y: 0.15, width: 0.4, height: 0.5 },
    },
    answer: 'WOODALL',
    hints: [
      'Look for a small plaque bolted beside the mural.',
      'The surname is also a street name nearby.',
      'W O O D A L L — the mural\'s signature, bottom-right corner.',
    ],
  },
  {
    id: 'timpson-puzzle',
    type: 'clock',
    prompt: '"Wee Andy" keeps time out front. What hour and minute does the shop clock show?',
    data: {
      targetTime: '08:29',
    },
    answer: '0829',
    hints: [
      'It\'s a cobbler\'s shop clock — read it like any other, hours then minutes.',
      'It\'s a little before half past eight.',
      'Enter it as four digits with no colon: 0829.',
    ],
  },
  {
    id: 'library-puzzle',
    type: 'photo',
    prompt: 'The library\'s foundation stone remembers the day it was laid. Find the date and set it down: DDMMMYYYY.',
    data: {
      referenceImage: '/assets/story/mara-letter.jpg', // TODO: real content — foundation stone photo
    },
    answer: '8SEP1876',
    hints: [
      'The stone sits low on the building\'s left-hand corner.',
      'The month is written as three letters, not a number.',
      'Format: day, three-letter month, year — no spaces. e.g. 8SEP1876.',
    ],
  },
  {
    id: 'hotel-puzzle',
    type: 'stub',
    prompt: 'TBD on site — placeholder puzzle so the loop is testable end-to-end.',
    data: {},
    answer: 'TBD', // TODO: real content — confirmed on-site puzzle for the Grand Hotel
    hints: ['This stop\'s real puzzle is still being designed on location.'],
  },
  {
    id: 'gallery-puzzle',
    type: 'stub',
    prompt: 'The gallery\'s prize seascape is unsigned. Mara is certain she knows the hand that painted it — name the artist.',
    data: {},
    answer: 'GRIMSHAW',
    hints: [
      'He painted moonlit harbours up and down this coast.',
      'His first name was John Atkinson.',
      'Surname only: GRIMSHAW.',
    ],
  },
];

// -----------------------------------------------------------------------------
// LOCATIONS
// -----------------------------------------------------------------------------
// TODO: real content — all coords below are dummy points scattered around
// Scarborough town centre, not the real stop locations.
export const locations: Location[] = [
  {
    id: 'church',
    name: 'St Martin-on-the-Hill',
    blurb: 'Mara: "The fire took the roof but spared the glass. Someone wanted it found."',
    coords: { lat: 54.2747933108324, lng: -0.4012013719245072 },
    puzzleId: 'church-puzzle',
    tileIndex: 0,
    letter: 'E',
    // No unlockedBy — this is the team's starting stop (see teams below).
  },
  {
    id: 'station',
    name: 'The Longest Bench',
    blurb: 'Mara: "A century of arrivals and farewells, carved into one unbroken seat."',
    coords: { lat: 54.279700383703386, lng: -0.4055935721961136 },
    puzzleId: 'station-puzzle',
    tileIndex: 1,
    letter: 'L',
    unlockedBy: 'church',
  },
  {
    id: 'phone',
    name: 'The Red Phone Booth',
    blurb: 'Mara: "It hasn\'t rung in years. Someone left a number anyway."',
    coords: { lat:54.28039776154972, lng: -0.4056614073431509 },
    puzzleId: 'phone-puzzle',
    tileIndex: 2,
    letter: 'I',
    unlockedBy: 'station',
  },
  {
    id: 'mural',
    name: 'Seafront Mural',
    blurb: 'Mara: "He painted the town from memory, near the end. Look him in the eye."',
    coords: { lat: 54.28083754658749, lng: -0.39708059936253415 },
    puzzleId: 'mural-puzzle',
    tileIndex: 3,
    letter: 'X',
    unlockedBy: 'phone',
  },
  {
    id: 'timpson',
    name: 'Timpson / Wee Andy',
    blurb: 'Mara: "Andy has kept perfect time outside this shop since before your grandmother\'s day."',
    coords: { lat: 54.28198773101192, lng: -0.40148312118784835 },
    puzzleId: 'timpson-puzzle',
    tileIndex: 4,
    letter: 'I',
    unlockedBy: 'mural',
  },
  {
    id: 'library',
    name: 'Scarborough Library',
    blurb: 'Mara: "Every book in this town owes its shelf to the day this stone was laid."',
    coords: { lat: 54.28108553692157, lng: -0.4013405502582063 },
    puzzleId: 'library-puzzle',
    tileIndex: 5,
    letter: 'R',
    unlockedBy: 'timpson',
  },
  {
    id: 'hotel',
    name: 'The Grand Hotel',
    blurb: 'Mara: "The booth pointed here. Whatever it is, it\'s waiting inside."',
    coords: { lat: 54.2805720579432, lng: -0.398297965070647 },
    puzzleId: 'hotel-puzzle',
    tileIndex: 6,
    unlockedBy: 'library',
  },
  {
    id: 'gallery',
    name: 'Scarborough Art Gallery',
    blurb: 'Mara: "Seven pieces restored. The gallery holds the eighth — but only once you\'ve earned the right to see it."',
    coords: { lat: 54.27876135317983, lng: -0.4015320715042106 },
    puzzleId: 'gallery-puzzle',
    tileIndex: 7,
    unlockedBy: 'hotel',
    requiresTileCount: 7,
  },
  {
    id: 'spa',
    name: 'The Spa',
    blurb: 'Mara: "Eight tiles clean. Six letters found. Whatever the truth is, it\'s in here."',
    coords: { lat: 54.2751, lng: -0.3963 },
    puzzleId: 'stub', // Finale uses the Scrambler screen (features/finale), not the puzzle host.
    tileIndex: -1,
    unlockedBy: 'gallery',
  },
];

// -----------------------------------------------------------------------------
// TEAMS
// -----------------------------------------------------------------------------
// Sample teams for testing the loop with more than one party. Real team
// creation happens at runtime via onboarding; these are seed/demo routes.
export const teams: TeamRoute[] = [
  {
    teamId: 'team-oxblood',
    orderedLocationIds: ['church', 'station', 'phone', 'mural', 'timpson', 'library', 'hotel', 'gallery', 'spa'],
    startIndex: 0,
  },
  {
    teamId: 'team-teal',
    orderedLocationIds: ['church', 'station', 'phone', 'mural', 'timpson', 'library', 'hotel', 'gallery', 'spa'],
    startIndex: 0,
  },
];

export const huntRoute: HuntRoute = {
  locations,
  teams,
  finalAnswer: 'ELIXIR',
};
