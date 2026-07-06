/**
 * =============================================================================
 * THE EDITABLE CONTENT FILE
 * =============================================================================
 * Everything a non-developer needs to change the hunt — clue text, puzzle
 * answers, hints, which mosaic tile/letter each stop awards — lives in this
 * one file. Nothing here is hardcoded into a component. The server (see
 * /server) imports this file directly, so it's the single source of truth
 * for both the app and the backend.
 *
 * To add or edit a stop:
 *   1. Add/edit an entry in `puzzles` with a unique `id`. Add an optional
 *      `followUpQuestion` for a text-answer gate shown after the minigame
 *      (e.g. a detail only visible on-site).
 *   2. Add/edit an entry in `locations` that points at that puzzle via
 *      `puzzleId`, and set its `tileIndex` (0-7, which mosaic tile it
 *      cleans) and optional `letter` (which ELIXIR letter it awards).
 *
 * Reveal order is no longer chained by hand here: the server assigns each
 * team its own shuffled order of the 7 field stops (every location except
 * `gallery` and `spa`) and reveals them one at a time as the team solves
 * each one. `gallery` unlocks once all 7 field tiles are clean; `spa` (the
 * finale) unlocks once the gallery is solved. See web/src/lib/hunt.ts.
 *
 * All puzzle answers are compared case-, space- and punctuation-
 * insensitively and ignore a leading "the"/"a" (see lib/answer.ts), so
 * "The Grand Hotel", "grand hotel" and "GRAND HOTEL" all work.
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

export type PuzzleType = 'jigsaw' | 't9' | 'photo' | 'observe' | 'tapImage' | 'clock' | 'emblemOrder' | 'stub';

export interface Puzzle {
  id: string;
  type: PuzzleType;
  /** The narrator's prompt/clue text, shown above the puzzle UI. */
  prompt: string;
  /** Puzzle-specific payload — shape depends on `type`, see features/puzzles/types/*. */
  data: Record<string, unknown>;
  /** Normalized-compare against the player's input (case/space/punctuation-insensitive). A list accepts any of several variants (e.g. "Woodall" / "John Woodall"). */
  answer: string | string[];
  /** Escalating hint ladder — vaguest first, most direct last. */
  hints: string[];
  /** Optional text-answer gate shown after the minigame is solved (e.g. an on-site-only detail). */
  followUpQuestion?: {
    prompt: string;
    answer: string | string[];
  };
}

export interface Location {
  id: string;
  name: string;
  /** The narrator's typewriter story beat, shown when this stop's sheet/puzzle opens. */
  blurb: string;
  coords: LatLng;
  puzzleId: string;
  /** Which mosaic tile (0..7) this stop cleans when solved. -1 = does not clean a tile (e.g. the finale). */
  tileIndex: number;
  /**
   * Which position (0-based) in `finalAnswer` this stop's solve fills, if any
   * — six of the eight stops award one. Indexed rather than a raw letter so
   * repeated letters (finalAnswer "ELIXIR" has two 'I's, filled by two
   * different stops) are tracked as distinct slots instead of colliding.
   */
  letterIndex?: number;
  /** Meters a device must be within to unlock this stop's puzzle. Defaults to DEFAULT_GEOFENCE_RADIUS_M (see lib/geo.ts) if unset. */
  geofenceRadius?: number;
  /** Optional photo-capture step offered after solving this stop, for the player's personal scrapbook. */
  scrapbookStep?: {
    prompt: string;
  };
  /** One-time themed reward card (a "ticket"). Defaults to showing on solve; 'arrival' shows it the moment the stop opens instead. */
  reward?: {
    title: string;
    body: string;
    image?: string;
    showOn?: 'arrival' | 'solve';
  };
}

export interface HuntRoute {
  locations: Location[];
  /** The word players unscramble from the six collected ELIXIR letters. */
  finalAnswer: string;
}

// -----------------------------------------------------------------------------
// PUZZLES
// -----------------------------------------------------------------------------
// Real content where the owner has confirmed it (Paxton/Bertie, the mural
// number gate, the bench handle count, Wee Andy's watch, Grimshaw). Anything
// still waiting on an owner-supplied photo or a real-world on-site reading is
// flagged `// TODO: OWNER` — see the content-item list in the PR/handoff notes.
export const puzzles: Puzzle[] = [
  {
    id: 'church-puzzle',
    type: 'jigsaw',
    prompt: 'The vestry window shows Peter, Stephen and Paul, shattered in the fire. Piece it back together, brass by brass.',
    data: {
      image: '/assets/puzzles/ChurchPuzzle.jpg', // Owner-supplied: the window with St Paul's sword removed
      gridSize: 3,
    },
    answer: 'reassembled',
    hints: [
      'Start with the corner pieces — they only fit one way.',
      'The lead lines form a cross at the centre; work outward from there.',
      'Nearly there — check the two tiles in the bottom row, they\'re swapped.',
    ],
    // The jigsaw itself isn't the real gate (it auto-completes once reassembled) —
    // this on-site-only detail is a spot-the-difference: PuzzleHost shows this
    // same restored image beside the question so players can compare it
    // against the real window in front of them.
    followUpQuestion: {
      prompt: 'You\'ve rebuilt the window — but the fire left something out. Compare it to the real one in front of you. What is missing from St Paul\'s hand?',
      answer: 'sword',
    },
  },
  {
    id: 'station-puzzle',
    type: 'observe',
    prompt: 'The longest bench in England has watched every arrival since Victorian times. How many iron handles run along its back?',
    data: {
      referenceImage: '/assets/puzzles/TrainStationBenchPuzzle.jpg',
    },
    answer: '32',
    hints: [
      'Walk the full length of the bench and count the ironwork brackets underneath the seat back, not just the visible ends.',
      'There are more than thirty.',
      'Thirty-two.',
    ],
  },
  {
    id: 'phone-puzzle',
    type: 't9',
    // The booth's real dial pad is the decoder — the team dials `digits`
    // below on the actual handset and works out the word by cycling
    // through each digit's letters there (2=ABC 3=DEF 7=PQRS 8=TUV 4=GHI
    // 3=DEF -> "22 33 777 8 444 33" -> B-E-R-T-I-E). The app just shows the
    // number (so it no longer needs to be found/read on-site) and takes the
    // resulting word via an A-Z grid — see types/t9/T9.tsx.
    prompt: 'Dial the number you see here on the phone, and type what it spelled.',
    data: {
      digits: '22 33 777 8 444 33',
    },
    answer: 'BERTIE',
    hints: [
      'An old handset spells letters through its digits — press a key repeatedly to cycle A, B, C... like texting on a brick phone.',
      'It\'s a royal nickname.',
      'Starts with B.',
    ],
  },
  {
    id: 'mural-puzzle',
    type: 'tapImage',
    prompt: 'Find him among the town\'s benefactors; read the key on the right for his number and name.',
    data: {
      image: '/assets/puzzles/Woodall Potrait.png', // Owner-supplied cutout portrait — TODO: OWNER the full mural + numbered key photo would replace this
      hitRegion: { x: 0.04, y: 0.02, width: 0.55, height: 0.85 }, // TODO: OWNER — recalibrate once the full mural photo is in
    },
    // The number is the real (un-googleable) gate — it can only be read off
    // the key on-site. The name is collected too, compared leniently.
    answer: '10',
    hints: [
      'Look at the key to the right of the mural — every figure on the wall is numbered.',
      'He\'s a well-known name from the town\'s history — figure ten.',
      'Number 10 on the key.',
    ],
    followUpQuestion: {
      prompt: 'And his name, from the same key?',
      answer: ['woodall', 'john woodall', 'john woodall esq'],
    },
  },
  {
    id: 'timpson-puzzle',
    type: 'clock',
    prompt: '"Wee Andy" keeps time out front. Drag the hands to match his real watch.',
    data: {
      targetTime: '08:29', // reference only — the Clock component checks against `answer` below
    },
    answer: '0829',
    hints: [
      'It\'s a little before half past eight.',
      'The hour hand sits just past 8.',
      'The minute hand sits just short of the 6 — 08:29.',
    ],
  },
  {
    id: 'library-puzzle',
    type: 'photo',
    prompt: 'The library holds a newspaper article with one detail blacked out. Find the real article on display and read what\'s missing.',
    data: {
      // TODO: OWNER — confirm this is the article exactly as displayed in-app, redaction and all
      referenceImage: '/assets/puzzles/LibraryPuzzle.jpg',
    },
    answer: '1876', // Owner-confirmed: the year hidden behind the redaction
    hints: [
      'The article can be found in the local topic files about the spa.',
      'The redacted 4 digit number is what you need to find on the physical copy.',
      'Ask a staff member, if you can\'t spot it — it\'s meant to be found in person.',
    ],
  },
  {
    id: 'hotel-puzzle',
    type: 'emblemOrder',
    prompt: 'Arrange the three crests in the order they hang above the stair. Then count the lions on the England crest.',
    data: {
      emblems: [
        { id: 'england', label: 'England', image: '/assets/puzzles/01(England No Lion).png' },
        { id: 'viking', label: 'Viking', image: '/assets/puzzles/02 (Viking).jpg' },
        { id: 'crown', label: 'Crown', image: '/assets/puzzles/03 (Crown).jpg' },
      ],
      correctOrder: ['england', 'viking', 'crown'], // TODO: OWNER — confirm the real left-to-right order above the stair
      lionCount: '5',
      englandNoLionsImage: '/assets/puzzles/01(England No Lion).png',
      englandLionsImage: '/assets/puzzles/04 (England Lions).jpg',
    },
    answer: '5',
    hints: [
      'Look up — the three crests hang in a row above the staircase.',
      'The England crest is the one with a red cross on white.',
      'Count every lion across the cross — there are five.',
    ],
  },
  {
    id: 'gallery-puzzle',
    type: 'stub',
    prompt: 'Find "Sic transit gloria mundi." Name the hand that painted it.',
    data: {},
    answer: ['grimshaw', 'john atkinson grimshaw'],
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
// Scarborough town centre, not the real stop locations. `gallery` and `spa`
// are special ids the server treats as the finale gate and the finale
// itself — see web/src/lib/hunt.ts.
export const locations: Location[] = [
  {
    id: 'church',
    name: 'St Martin-on-the-Hill',
    blurb:
      '1871. They sold this town\'s water as a cure, and it nearly killed the man who would be king — typhoid, in his glass. He lived. So they gave thanks in coloured glass, here. Rebuild the window. Then stand before the real one, and tell me what the fire left out.',
    coords: { lat: 54.2747933108324, lng: -0.4012013719245072 },
    puzzleId: 'church-puzzle',
    tileIndex: 0,
    letterIndex: 0, // 'E'
    scrapbookStep: { prompt: 'Get your team in front of the real vestry window, now that you\'ve spotted what the fire took.' },
  },
  {
    id: 'station',
    name: 'The Longest Bench',
    blurb:
      'She waited on the longest bench in England the morning the Spa burned — watching who arrived, and who ran. Sit where she sat. Count what a hundred and fifty years hasn\'t changed.',
    coords: { lat: 54.279700383703386, lng: -0.4055935721961136 },
    puzzleId: 'station-puzzle',
    tileIndex: 1,
    letterIndex: 1, // 'L'
    scrapbookStep: { prompt: 'Get your team on the longest bench in England.' },
  },
  {
    id: 'phone',
    name: 'The Red Phone Booth',
    blurb:
      'The night before the fire, a man stood in this box and dialled a number he was never meant to have — a private line to the palace. He was trying to warn the prince. Work the dial. See who he was calling.',
    coords: { lat:54.28039776154972, lng: -0.4056614073431509 },
    puzzleId: 'phone-puzzle',
    tileIndex: 2,
    letterIndex: 2, // 'I' (first of two)
    scrapbookStep: { prompt: 'Squeeze your team into the phone booth for a photo.' },
  },
  {
    id: 'mural',
    name: 'Seafront Mural',
    blurb:
      'The town painted its benefactors on this wall in gold. One was a banker who moved the Corporation\'s money and lit nothing with his own hands — that\'s how the worst of them work. Find him. The key will name him.',
    coords: { lat: 54.28083754658749, lng: -0.39708059936253415 },
    puzzleId: 'mural-puzzle',
    tileIndex: 3,
    letterIndex: 3, // 'X'
    scrapbookStep: { prompt: 'Get your team in front of the mural, now that you\'ve found him among the gold.' },
    reward: {
      title: 'Central Tramway',
      body: 'One ascent. Take the cliff tram up — save your legs. Show this ticket to travel.',
      image: '/assets/puzzles/TramTicket.png',
    },
  },
  {
    id: 'timpson',
    name: 'Timpson / Wee Andy',
    blurb:
      'A watch in this window stopped one morning and was never wound again. It reads the minute the Spa caught — the minute this town agreed to stop asking why. Set the hands to match.',
    coords: { lat: 54.28198773101192, lng: -0.40148312118784835 },
    puzzleId: 'timpson-puzzle',
    tileIndex: 4,
    letterIndex: 4, // 'I' (second of two)
    scrapbookStep: { prompt: 'Get your team by Wee Andy\'s window and his stopped watch.' },
  },
  {
    id: 'library',
    name: 'Scarborough Library',
    blurb:
      'The papers called it an accident and moved on. But the local files keep what the headlines dropped. Find the cutting they inked over. The number they hid is the year they\'d rather you forgot.',
    coords: { lat: 54.28108553692157, lng: -0.4013405502582063 },
    puzzleId: 'library-puzzle',
    tileIndex: 5,
    letterIndex: 5, // 'R'
    scrapbookStep: { prompt: 'Get your team with the redacted article you found.' },
  },
  {
    id: 'hotel',
    name: 'The Grand Hotel',
    blurb:
      'This is where they dined while the Spa still smoked. Three crests hang above the stair. Read them in the order they hang — then count the lions the Corporation quietly filed off one of them.',
    coords: { lat: 54.2805720579432, lng: -0.398297965070647 },
    puzzleId: 'hotel-puzzle',
    tileIndex: 6,
    // Indoor caveat: GPS fixes are unreliable inside the hotel lobby, so this
    // stop leans on its on-site observation answer as the real backstop —
    // don't tighten geofenceRadius here expecting GPS alone to gate it.
    scrapbookStep: { prompt: 'Find the miniature Grand Hotel in the glass case, and get your team next to it.' },
  },
  {
    id: 'gallery',
    name: 'Scarborough Art Gallery',
    blurb:
      'You\'ve rebuilt his picture from fragments scattered across this town. Now stand before the thing itself — the fire, painted before the ash was cold, the guilty hidden in the smoke. Name the hand that made it, and it\'s yours.',
    coords: { lat: 54.27876135317983, lng: -0.4015320715042106 },
    puzzleId: 'gallery-puzzle',
    tileIndex: 7,
    scrapbookStep: { prompt: 'Get your team in front of "Sic transit gloria mundi," now that you know its name.' },
    reward: {
      title: 'Gallery Admission',
      body: 'One entry. They\'re expecting you. Show this ticket to enter.',
      image: '/assets/puzzles/GalleryEntry.png',
      showOn: 'arrival',
    },
  },
  {
    id: 'spa',
    name: 'The Spa',
    blurb:
      'Here it stood. Here it burned. Everything they drowned, you\'ve raised. One word is left — the thing they poisoned a town and killed a Spa to keep selling. Say it, and let the record finally read true.',
    coords: { lat: 54.27699380031567, lng: -0.3981675576653016 },
    puzzleId: 'stub', // Finale uses the Scrambler screen (features/finale), not the puzzle host.
    tileIndex: -1,
  },
];

export const huntRoute: HuntRoute = {
  locations,
  finalAnswer: 'ELIXIR',
};
