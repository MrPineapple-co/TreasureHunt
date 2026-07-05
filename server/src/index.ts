import fs from 'node:fs';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { env } from './env';
import { registerTeamRoutes } from './teams/routes';
import { registerLeaderboardRoutes } from './leaderboard/routes';
import { registerMonitorRoutes } from './monitor/routes';
import './db'; // ensures schema exists before routes touch it

const app = Fastify({ logger: true });

registerTeamRoutes(app);
registerLeaderboardRoutes(app);
registerMonitorRoutes(app);

if (!env.ADMIN_KEY) {
  app.log.warn('ADMIN_KEY is not set — /api/monitor will refuse every request until it is.');
}

if (fs.existsSync(env.WEB_DIST)) {
  app.register(fastifyStatic, { root: env.WEB_DIST });
  app.setNotFoundHandler((req, reply) => {
    if (req.raw.url?.startsWith('/api/')) {
      reply.code(404).send({ error: 'Not found' });
      return;
    }
    reply.sendFile('index.html');
  });
} else {
  app.log.warn(`WEB_DIST (${env.WEB_DIST}) not found — run "npm run build --prefix web" to serve the app from here.`);
}

app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .then(() => app.log.info(`Burning Truth server listening on :${env.PORT}`))
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
