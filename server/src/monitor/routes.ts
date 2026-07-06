import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../env';
import { TeamError, createDevTeam, deleteAllTeams, deleteTeam, getLeaderboard } from '../teams/store';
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

  /** Removes one team (and its players) — for the organizer to clear a mis-created or test team. */
  app.delete<{ Params: { teamId: string } }>('/api/monitor/teams/:teamId', async (req, reply) => {
    if (!isAuthorized(req)) return reject(reply);
    try {
      deleteTeam(req.params.teamId);
      reply.send({ ok: true });
    } catch (err) {
      if (err instanceof TeamError) {
        reply.code(err.status).send({ error: err.message });
        return;
      }
      throw err;
    }
  });

  /** Wipes every non-dev team and player — for starting a fresh event. The hidden dev team survives. */
  app.delete('/api/monitor/teams', async (req, reply) => {
    if (!isAuthorized(req)) return reject(reply);
    deleteAllTeams();
    reply.send({ ok: true });
  });

  /** Idempotent — creates the hidden "Dev Team" (passcode 0000) if it doesn't exist yet, or returns it. */
  app.post('/api/monitor/dev-team', async (req, reply) => {
    if (!isAuthorized(req)) return reject(reply);
    reply.send(createDevTeam());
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
