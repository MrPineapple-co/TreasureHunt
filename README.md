# The Burning Truth — Pre-Beta

A mobile-first web app for a location-based treasure hunt in Scarborough. This build is a **pre-beta**: it proves out the core mechanics — themed map, marker unlock loop, in-app navigation, a pluggable puzzle framework, and two progress trackers — with dummy content. It is not the full game and has no backend.

## Stack

React + TypeScript + Vite, Tailwind (single design-token layer), Framer Motion, Zustand, Google Maps JS API via `@vis.gl/react-google-maps`, `vite-plugin-pwa`, `idb-keyval`.

## Run it

```bash
npm install
cp .env.example .env   # then add your Google Maps key, see below
npm run dev
```

Open the printed `localhost` URL on your phone (same Wi‑Fi) or in a desktop browser resized to mobile width. Add `-- --host` to `npm run dev` (i.e. edit the `dev` script or run `npx vite --host`) to expose the dev server on your LAN for phone testing.

## Build

```bash
npm run build     # type-checks, then builds a static bundle to dist/
npm run preview   # serves the production build locally
```

`vite-plugin-pwa`/`workbox-build` are pinned to versions that work on Node 18.16+ (newer majors of both require Node ≥ 20 and fail the service-worker generation step with a cryptic `Dynamic require of "workbox-build"` error — if you bump those deps later and hit that, it's a Node version problem, not a real bug).

## Environment: Google Maps key

The map needs `VITE_GOOGLE_MAPS_KEY` in a `.env` file at the repo root (see `.env.example`). Get one at the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials):

1. Create/select a project, enable **billing** (Maps has a generous free tier, but the key won't render tiles without a billing account attached — you'll see a *"This page can't load Google Maps correctly"* dialog otherwise, even though the map often still renders underneath in a degraded/watermarked dev mode).
2. Enable the **Maps JavaScript API**.
3. Create an API key. For local dev, leave it unrestricted or add `http://localhost:5173/*`; add your production domain before shipping.
4. Put it in `.env`:
   ```
   VITE_GOOGLE_MAPS_KEY=your_key_here
   ```

**`.env` is gitignored — never commit it.** `.env.example` is the committed placeholder.

We deliberately use the classic `Marker` component (not `AdvancedMarker`): Advanced Markers require a Cloud Console **Map ID**, and a Map ID makes Google ignore our inline JSON style (`data/mapStyle.ts`). Since the brief calls for a custom sepia/parchment style defined in one file, we kept inline styling and classic markers, which need no extra Cloud Console setup beyond the key itself.

### Swapping map engines later

`features/map/MapProvider.tsx` is the only file that talks to `@vis.gl/react-google-maps`'s provider. To swap to MapLibre GL, replace the provider there and update `ThemedMap.tsx`'s `<Map>`; everything else (markers, nav panel, location sheet) consumes the map through props/hooks, not the provider directly.

## iOS Safari notes

- iOS Safari does **not** support fullscreen for regular tabs — a PWA only goes edge-to-edge / hides browser chrome once the user taps **Share → Add to Home Screen** and relaunches it from that home-screen icon. There's no way to trigger this programmatically; it's a one-time manual step you should walk testers through.
- The current PWA icons (`public/icons/*.svg`) are SVG. iOS's `apple-touch-icon` historically wants a **PNG**; SVG apple-touch-icons aren't reliably honored on iOS. Before a real device test, export PNG versions (180×180 at minimum) and add `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">` to `index.html`.

## `data/route.config.ts` — the editable content file

This is the one file a non-developer needs to touch to change locations, puzzles, tile/letter assignments, or the route order. It's heavily commented in place. In short:

- `puzzles[]` — one entry per puzzle: `type`, `prompt`, `data` (shape depends on `type`), `answer`, and an escalating `hints[]` ladder.
- `locations[]` — one entry per stop: name, blurb, coords, which puzzle it uses, which mosaic tile it cleans (`tileIndex`, 0–7), which ELIXIR letter it awards (optional), and `unlockedBy` (the previous location's id — this is what keeps the map from showing every marker at once).
- `teams[]` — sample routes for testing with more than one team; any team created through onboarding that isn't listed here just gets the full chain in config order (see `lib/routeHelpers.ts`).

Every placeholder value (coords, images, answers) is marked `// TODO: real content`.

## Puzzle framework

`features/puzzles/PuzzleHost.tsx` loads a location's puzzle and renders it via `features/puzzles/registry.ts`, which maps a `PuzzleType` to a component under `types/`. Two types are fully real:

- **`jigsaw`** (`types/jigsaw/`) — tap two tiles to swap them; auto-submits once reassembled.
- **`t9`** (`types/t9/`) — an on-screen phone keypad; tap a slot to select it, then press its key to cycle that slot's letters (press again to cycle further — tap another slot to move on).

The rest (`photo`, `observe`, `tapImage`, `clock`, `stub`) are minimal components that accept the configured answer, so the full loop (solve → clean a tile → award a letter → unlock the next marker) is testable end-to-end even before real puzzle content exists.

## Progress persistence

`services/progressService.ts` defines a small `ProgressService` interface (`load`/`save`/`clear`) backed by IndexedDB (`idb-keyval`) today. `store/progressStore.ts` is the single Zustand store that owns team identity + solved locations + clean tiles + collected letters, and calls the service on every mutation. To move to a server later, swap the implementation behind `progressService` — nothing else in the app needs to change.

## Deploying to a Jetson (or any Linux box)

This is a static build — no Node process needs to run in production.

1. On your dev machine: `npm run build`, then copy `dist/` to the Jetson (`scp -r dist/ user@jetson:/srv/burning-truth`).
2. Serve it with **Caddy** (simplest — automatic HTTPS if you're fronting it with a real domain, though a Cloudflare Tunnel makes that unnecessary):
   ```
   # /etc/caddy/Caddyfile
   :8080 {
       root * /srv/burning-truth
       encode gzip
       try_files {path} /index.html
       file_server
   }
   ```
   `try_files ... /index.html` matters — this is a client-side-routed SPA (React Router), so unknown paths need to fall back to `index.html`.

   Or with **nginx**:
   ```nginx
   server {
       listen 8080;
       root /srv/burning-truth;
       location / {
           try_files $uri /index.html;
       }
   }
   ```
3. Expose it with a **Cloudflare Tunnel** rather than opening a port: `cloudflared tunnel --url http://localhost:8080` for a quick throwaway URL, or set up a named tunnel + DNS record for something stable. This also gets you HTTPS for free, which the Geolocation API (player-location dot) requires on anything other than `localhost`.
4. Remember to add whatever hostname you land on (the Cloudflare Tunnel URL or your real domain) to the Google Maps key's allowed referrers in the Cloud Console — otherwise the map will refuse to load in production even though it worked in dev.

Backend (multi-device sync, real-time team state, admin content editing) is future work — this pass is local-storage-only by design.

## What's explicitly out of scope this pass

- Real location content, images, puzzle answers (all marked `// TODO: real content` in `data/route.config.ts` and asset filenames).
- A backend / server-side `ProgressService`.
- The 5 stub puzzle types getting real interactions (`photo`, `observe`, `tapImage`, `clock`, `stub` all currently take free-text answers).
- Self-hosted display/body fonts — `app/theme/tokens.ts` currently uses system-font stand-ins (`Iowan Old Style`/`Palatino`/Georgia for display, system sans for body) styled to hit the right feel. Swap in real `@font-face` files under `public/fonts` when the owner picks faces (e.g. Playfair Display + Source Sans 3).
