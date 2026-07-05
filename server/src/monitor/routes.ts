import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../env';
import { getLeaderboard } from '../teams/store';
import { subscribeLeaderboard } from '../teams/events';

/** Rejects unless the caller presents the configured ADMIN_KEY (header or query) — and refuses everyone if it isn't set at all. */
function isAuthorized(req: FastifyRequest): boolean {
  if (!env.ADMIN_KEY) return false;
  const key = req.headers['x-admin-key'] ?? (req.query as Record<string, string | undefined> | undefined)?.key;
  return key === env.ADMIN_KEY;
}

function reject(reply: FastifyReply) {
  reply.code(env.ADMIN_KEY ? 401 : 503).send({ error: env.ADMIN_KEY ? 'Invalid admin key' : 'Monitor not configured' });
}

/** Read-only view of every team, for the organizer running the event — not linked from the app UI. */
export function registerMonitorRoutes(app: FastifyInstance) {
  app.get('/api/monitor', async (req, reply) => {
    if (!isAuthorized(req)) return reject(reply);
    reply.send(getLeaderboard());
  });

  app.get('/api/monitor/stream', async (req, reply) => {
    if (!isAuthorized(req)) return reject(reply);

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    const send = (teams: ReturnType<typeof getLeaderboard>) => {
      reply.raw.write(`data: ${JSON.stringify(teams)}\n\n`);
    };

    send(getLeaderboard());
    const unsubscribe = subscribeLeaderboard(send);
    const heartbeat = setInterval(() => reply.raw.write(': ping\n\n'), 20000);

    req.raw.on('close', () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });
}
