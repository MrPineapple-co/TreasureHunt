import type { FastifyInstance } from 'fastify';
import { getLeaderboard } from '../teams/store';
import { subscribeLeaderboard } from '../teams/events';

/** Public — every player can see the leaderboard, no admin key needed. */
export function registerLeaderboardRoutes(app: FastifyInstance) {
  app.get('/api/leaderboard', async (_req, reply) => {
    reply.send(getLeaderboard());
  });

  app.get('/api/leaderboard/stream', async (req, reply) => {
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
