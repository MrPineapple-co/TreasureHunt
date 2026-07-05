# Burning Truth — Server

Fastify + SQLite backend that owns each team's per-team randomized stop order and live progress, and serves the built `/web` app from the same process.

Puzzle/story content (`answer`, `followUpQuestion`, `tileIndex`, `letter`, coords, etc.) is **not** duplicated here — the server imports `../web/src/data/route.config.ts` directly at runtime, so that file stays the single source of truth for both the client and the server.

## Run it

```bash
npm install
npm run dev        # tsx watch — API on :8787 (or $PORT)
```

In dev, run `/web`'s own `npm run dev` (Vite) alongside this for hot reload; the web app isn't required to be built yet — `npm run dev` here logs a warning and just serves the API until `web/dist` exists.

## Deploying to a Jetson (or any Linux box)

One Node process serves both the built web app and the API:

```bash
npm run build --prefix ../web   # produces web/dist
npm start                        # serves web/dist + the API on one port ($PORT, default 8787)
```

Run that under a process manager (`pm2 start npm --name burning-truth -- start`, or a systemd unit) so it survives reboots/crashes on-site. Expose it with a **Cloudflare Tunnel** rather than opening a port — `cloudflared tunnel --url http://localhost:8787` for a quick throwaway URL, or a named tunnel + DNS record for something stable. This also gets you HTTPS for free, which the Geolocation API (player location, geofencing, monitor pings) requires on anything other than `localhost`. Whatever hostname you land on needs adding to the Google Maps key's allowed referrers in the Cloud Console, or the map won't load in production even though it worked in dev.

## Environment

| Var | Default | Purpose |
|---|---|---|
| `PORT` | `8787` | API/static server port |
| `DB_PATH` | `server/data/hunt.sqlite` | SQLite file (gitignored) |
| `WEB_DIST` | `../web/dist` | Built web app served as static files |
| `ADMIN_KEY` | *(none)* | Required header/query key for `/api/monitor`. **Unset means the monitor refuses every request** (fails closed, not open) — set this before relying on it |

## Data model

- **teams**: id, name (unique, case-insensitive), seal id, hashed 4-digit passcode, that team's shuffled `field_order` (the 7 field-stop ids), solved stop ids, per-stop solved timestamps, clean mosaic tile indexes, collected letter indexes (positions in `finalAnswer`, not raw letters — two stops can award the same repeated letter), finale-complete flag, started/finished timestamps, last-known lat/lng + timestamp.
- **players**: id, team id, name, created-at. Any player belonging to a team can act on that team's behalf; solving always advances the whole team, never just the submitting player.

`currentStopId` is **derived, not stored**: the first unsolved id in the team's `field_order`; once all 7 are solved, `gallery`; once gallery is solved, `spa`; once the finale is complete, `null`. Only this one stop is ever exposed to a team — the rest of their order is not revealed in advance.

## API

All bodies/responses are JSON. Errors are `{ "error": string }` with a matching HTTP status.

### `POST /api/teams`
Create a team. Body: `{ teamName, passcode, sealId, playerName }` (`passcode` is 4 digits). `teamName` must be unique (case-insensitive). Registers `playerName` as the first player. → `201 { playerId, playerName, state }`.

### `POST /api/teams/join`
Join an existing team. Body: `{ teamName, passcode, playerName }`. → `{ playerId, playerName, state }`. `401` on a bad name/passcode.

### `GET /api/teams/:teamId/state?playerId=`
Current team state (see shape below). `403` if `playerId` isn't on that team.

### `POST /api/teams/:teamId/answer`
Body: `{ playerId, locationId, answer, followUpAnswer? }`. `locationId` must equal the team's current `currentStopId` (`409` otherwise — the map should never let a team submit anywhere else). Answer is compared via the same lenient normalization used client-side (case/space/punctuation-insensitive, ignores a leading "the"/"a"); a puzzle's `answer` (and `followUpQuestion.answer`) can be a single string or a list of accepted variants (e.g. a surname with/without a first name). If the puzzle has a `followUpQuestion`, `followUpAnswer` must also match. On success: advances `currentStopId`, marks the tile clean, records the stop's `letterIndex` in `collectedLetterIndexes` (index into `finalAnswer`, not the raw letter — two stops can award the same repeated letter), and broadcasts the new state over SSE. → updated `state`, or `422` on a wrong answer.

### `POST /api/teams/:teamId/finale`
Body: `{ playerId }`. Only valid once `currentStopId === "spa"`. Marks `finaleComplete` and stamps `finishedAt`.

### `POST /api/teams/:teamId/location`
Body: `{ playerId, lat, lng }`. Records last-known location (meant to be called throttled, every 20–30s, while a hunt is active and the player has granted location — see the front-end's geofencing workstream). Powers the organizer monitor's live map.

### `GET /api/teams/:teamId/stream?playerId=`
Server-Sent Events. Sends the current state immediately, then a new `data:` event every time that team's state changes (answer, finale, location). A `: ping` comment keeps the connection alive every 20s. This is how every team member's device stays in sync within a couple of seconds without polling.

### `GET /api/leaderboard`
Public — no admin key needed, every player can see this. Every team's state, ranked by `rankTeams` (most mosaic tiles first, ties broken by least elapsed time — a finished team's elapsed time is measured to `finishedAt`, an in-progress team's to now). → `state[]`.

### `GET /api/leaderboard/stream`
Same ranked array over SSE, re-sent whenever any team's state changes (answer, finale, location on any team — not just one).

### `GET /api/monitor`
Protected: requires `ADMIN_KEY` via the `x-admin-key` header (or a `?key=` query param, since `EventSource` can't set headers — used by the stream variant below). `401` on a wrong key, `503` if `ADMIN_KEY` isn't configured at all. Same ranked array as the leaderboard, but this is the endpoint meant for the person running the event — `currentStopId`, tile/letter counts, `finishedAt`, and `lastLocation` are all present per team, not just what's safe to show players.

### `GET /api/monitor/stream?key=`
Same data as `/api/monitor`, live over SSE. Not linked from anywhere in the app UI — the organizer opens `/monitor` directly and enters the key there.

### Team state shape

```json
{
  "teamId": "…", "teamName": "…", "sealId": "oxblood",
  "fieldOrder": ["station", "phone", "mural", "church", "hotel", "library", "timpson"],
  "currentStopId": "phone",
  "solvedLocationIds": ["station"],
  "cleanTileIndexes": [1],
  "collectedLetterIndexes": [1],
  "finaleComplete": false,
  "startedAt": "2026-…", "finishedAt": null,
  "lastLocation": { "lat": 54.28, "lng": -0.40, "at": "2026-…" }
}
```

## Tests

None yet at the server layer — the gating logic (`deriveCurrentStopId`) is intentionally a pure function in `src/teams/store.ts` so it's easy to cover; the shared Vitest suite for the reveal/marker logic lives in `/web` (see its README) and exercises the equivalent front-end gating module.
