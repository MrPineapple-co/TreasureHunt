# The Burning Truth

A location-based treasure hunt for real, simultaneous teams. Monorepo:

- [`/web`](web/README.md) — the player-facing PWA (React + Vite). Puzzle/story content lives in `web/src/data/route.config.ts`.
- [`/server`](server/README.md) — the multiplayer backend (Fastify + SQLite) that owns each team's per-team randomized stop order, progress, and live sync. Serves the built `/web` app and the API from one process, meant to run on the on-site Jetson.

See each package's README for local setup, environment variables (`VITE_GOOGLE_MAPS_KEY` in `/web`, `ADMIN_KEY` in `/server`), and the Jetson + Cloudflare Tunnel deploy steps (in `server/README.md`, since `/server` is what actually gets deployed and run there).
