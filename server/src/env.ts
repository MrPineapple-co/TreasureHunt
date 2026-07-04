import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export const env = {
  PORT: Number(process.env.PORT) || 8787,
  /** Header/query key an organizer must present to hit /api/monitor. Required in production. */
  ADMIN_KEY: process.env.ADMIN_KEY ?? '',
  /** SQLite file location. */
  DB_PATH: process.env.DB_PATH ?? path.resolve(here, '../data/hunt.sqlite'),
  /** Built web app to serve as static files; empty in dev where Vite serves it separately. */
  WEB_DIST: process.env.WEB_DIST ?? path.resolve(here, '../../web/dist'),
};
