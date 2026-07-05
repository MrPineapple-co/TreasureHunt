# The Burning Truth — Web

The player-facing PWA for a location-based, multi-team treasure hunt in Scarborough: themed map, marker unlock loop, in-app navigation, a pluggable puzzle framework, GPS geofencing, a personal scrapbook, and two progress trackers. Team state (who's solved what, in what order) is owned by `/server` — see the root README and `/server/README.md` for the backend half of this.

## Stack

React + TypeScript + Vite, Tailwind (single design-token layer), Framer Motion, Zustand, Google Maps JS API via `@vis.gl/react-google-maps`, `vite-plugin-pwa`, `idb-keyval`, `jspdf`, Vitest.

## Run it

```bash
npm install
cp .env.example .env   # then add your Google Maps key, see below
npm run dev
```

This starts Vite on `:5173` and proxies `/api/*` to `/server` on `:8787` (see `vite.config.ts`) — run `/server`'s own `npm run dev` alongside this one for the app to actually create/join teams. Open the printed `localhost` URL on your phone (same Wi‑Fi) or in a desktop browser resized to mobile width. Add `-- --host` to `npm run dev` to expose the dev server on your LAN for phone testing.

## Build & test

```bash
npm run build     # type-checks, then builds a static bundle to dist/
npm run preview   # serves the production build locally
npm test          # Vitest — pure-logic modules (lib/hunt.ts, lib/answer.ts, lib/clockMath.ts)
```

`vite-plugin-pwa`/`workbox-build` are pinned to versions that work on Node 18.16+ (newer majors of both require Node ≥ 20 and fail the service-worker generation step with a cryptic `Dynamic require of "workbox-build"` error — if you bump those deps later and hit that, it's a Node version problem, not a real bug).

## Environment: Google Maps key

The map needs `VITE_GOOGLE_MAPS_KEY` in a `.env` file in this directory (see `.env.example`). Get one at the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials):

1. Create/select a project, enable **billing** (Maps has a generous free tier, but the key won't render tiles without a billing account attached — you'll see a *"This page can't load Google Maps correctly"* dialog otherwise, even though the map often still renders underneath in a degraded/watermarked dev mode).
2. Enable the **Maps JavaScript API**.
3. Create an API key. For local dev, leave it unrestricted or add `http://localhost:5173/*`; add your production domain before shipping.
4. Put it in `.env`:
   ```
   VITE_GOOGLE_MAPS_KEY=your_key_here
   ```

**`.env` is gitignored — never commit it.** `.env.example` is the committed placeholder.

We deliberately use the classic `Marker` component (not `AdvancedMarker`): Advanced Markers require a Cloud Console **Map ID**, and a Map ID makes Google ignore our inline JSON style (`data/mapStyle.ts`). Since the brief calls for a custom sepia/parchment style defined in one file, we kept inline styling and classic markers, which need no extra Cloud Console setup beyond the key itself. Field-stop markers tint to the team's seal color; the gallery and spa render as fixed silver/gold markers regardless of team (`lib/sealMarker.ts`).

### Swapping map engines later

`features/map/MapProvider.tsx` is the only file that talks to `@vis.gl/react-google-maps`'s provider. To swap to MapLibre GL, replace the provider there and update `ThemedMap.tsx`'s `<Map>`; everything else (markers, nav panel, location sheet) consumes the map through props/hooks, not the provider directly.

## iOS Safari notes

- iOS Safari does **not** support fullscreen for regular tabs — a PWA only goes edge-to-edge / hides browser chrome once the user taps **Share → Add to Home Screen** and relaunches it from that home-screen icon. There's no way to trigger this programmatically; it's a one-time manual step you should walk testers through.
- The current PWA icons (`public/icons/*.svg`) are SVG. iOS's `apple-touch-icon` historically wants a **PNG**; SVG apple-touch-icons aren't reliably honored on iOS. Before a real device test, export PNG versions (180×180 at minimum) and add `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">` to `index.html`.
- The Geolocation API (player-location dot, geofencing, organizer monitor pings) requires HTTPS on anything other than `localhost` — see the Jetson deploy notes in the root README for the Cloudflare Tunnel that provides this.

## `data/route.config.ts` — the editable content file

This is the one file a non-developer needs to touch to change locations, puzzles, tile/letter assignments, or clue text. It's heavily commented in place. In short:

- `puzzles[]` — one entry per puzzle: `type`, `prompt`, `data` (shape depends on `type`), `answer` (a string, or a list of accepted variants for a lenient match), an escalating `hints[]` ladder, and an optional `followUpQuestion` — a second text-answer gate shown after the minigame solves (e.g. an on-site-only detail the minigame itself can't check).
- `locations[]` — one entry per stop: name, blurb, coords, which puzzle it uses, which mosaic tile it cleans (`tileIndex`, 0–7), which position in the final word it fills (`letterIndex`, optional), an optional `geofenceRadius` override, and an optional `scrapbookStep` (a photo-capture prompt shown after solving).

There's no `unlockedBy` chain or per-team route list here anymore — `/server` assigns each team its own shuffled order of the 7 field stops and reveals them one at a time as the team solves each one (`web/src/lib/hunt.ts`, shared with the server). Real coordinates are still needed for every stop — see the root README's content-item list.

## Puzzle framework

`features/puzzles/PuzzleHost.tsx` loads a location's puzzle, gates it behind `useGeofence` (device must be within `geofenceRadius` of the stop, dev override in `/dev`), and renders the minigame via `features/puzzles/registry.ts`, which maps a `PuzzleType` to a component under `types/`:

- **`jigsaw`** — tap two tiles to swap them; auto-submits once reassembled.
- **`t9`** — an A–Z grid; the actual decoding happens on the real phone booth's keypad on-site, the app just takes the resulting word.
- **`clock`** — an analog clock face with draggable hour/minute hands (`lib/clockMath.ts` has the angle-snapping math); Confirm submits the same `HHMM` string a text field would have.
- **`observe`** / **`photo`** / **`tapImage`** / **`stub`** — free-text answer, optionally after revealing a reference image or tapping a hotspot first.

If a puzzle has a `followUpQuestion`, solving the minigame moves to a second text-answer stage before the stop counts as solved; both answers are submitted to the server together.

## Team state & progress

There's no local-only progress anymore. `store/progressStore.ts` (Zustand) holds only the device's identity (`teamId`/`playerId`, cached via `services/identityStore.ts`) plus whatever the server last told it; `services/teamApi.ts` is the fetch/SSE client for `/server`. Onboarding creates or joins a team (name + 4-digit passcode + seal), and every mutation (answer submitted, finale completed) round-trips through the server and echoes back over SSE — so every player on a team sees the same state within a couple of seconds, on any device.

## Scrapbook

Some stops (see `scrapbookStep` in `route.config.ts` — currently the hotel miniature, the station bench, and the gallery painting) offer a photo-capture prompt right after solving. Photos are personal, not shared with the team: `services/scrapbookStore.ts` stores them in this device's IndexedDB, keyed by player. `features/scrapbook/ScrapbookScreen.tsx` (`/scrapbook`, linked from the Dock) pages through a player's photos with captions, and can export everything as a themed PDF (`lib/scrapbookPdf.ts`, via `jspdf`) — cover page with team name + seal color, one page per photo. Uploading thumbnails to the server for the organizer monitor is deliberately not implemented (was scoped as optional/off-by-default).

## Geofencing

`features/puzzles/useGeofence.ts` compares the device's live position (reusing the same `watchPosition`-based hook the map's player dot uses) against a stop's `coords` + `geofenceRadius` (default 40m, `lib/geo.ts`). Outside the radius, `PuzzleHost` shows the stop's blurb, distance, and "Get closer to unlock" instead of the puzzle, and re-checks live as the device moves. `/dev` has a bypass toggle for testing the whole loop on one machine. `features/map/useLocationReporting.ts`, mounted at the app root, pings the server with the device's position every ~25s while a hunt is active, for the organizer monitor.

## Deploying to a Jetson (or any Linux box)

This app is no longer a standalone static site — `/server` serves both the built `dist/` and the API from one Fastify process. See the root `README.md` for the full deploy steps (build here, point `/server`'s `WEB_DIST` at `dist/`, run one Node process, expose it via Cloudflare Tunnel).

## What's still owner-dependent

- Real GPS coordinates for every stop (all still placeholder Scarborough points).
- A few stops' content is explicitly marked `// TODO: OWNER` in `route.config.ts` pending real photos/values: the church window (confirm sword removed), the mural photo + key, the library redaction, the hotel emblem photo + lion count.
- Self-hosted display/body fonts — `app/theme/tokens.ts` currently uses system-font stand-ins (`Iowan Old Style`/`Palatino`/Georgia for display, system sans for body) styled to hit the right feel. Swap in real `@font-face` files under `public/fonts` when the owner picks faces (e.g. Playfair Display + Source Sans 3).
- PNG `apple-touch-icon`s for iOS home-screen installs (current icons are SVG).
