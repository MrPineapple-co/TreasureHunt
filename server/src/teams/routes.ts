import type { FastifyInstance } from 'fastify';
import {
  TeamError,
  createTeam,
  getTeamState,
  joinTeam,
  requirePlayerOnTeam,
  resetProgress,
  submitAnswer,
  submitFinale,
  updateLocation,
} from './store';
import { subscribeTeamState } from './events';

function sendTeamError(reply: import('fastify').FastifyReply, err: unknown) {
  if (err instanceof TeamError) {
    reply.code(err.status).send({ error: err.message });
    return;
  }
  throw err;
}

export function registerTeamRoutes(app: FastifyInstance) {
  app.post<{ Body: { teamName: string; passcode: string; sealId: string; playerName: string } }>(
    '/api/teams',
    async (req, reply) => {
      const { teamName, passcode, sealId, playerName } = req.body ?? ({} as never);
      try {
        const { playerId, state } = createTeam(teamName, passcode, sealId, playerName);
        reply.code(201).send({ playerId, playerName: playerName.trim(), state });
      } catch (err) {
        sendTeamError(reply, err);
      }
    },
  );

  app.post<{ Body: { teamName: string; passcode: string; playerName: string } }>(
    '/api/teams/join',
    async (req, reply) => {
      const { teamName, passcode, playerName } = req.body ?? ({} as never);
      try {
        const { playerId, state } = joinTeam(teamName, passcode, playerName);
        reply.send({ playerId, playerName: playerName.trim(), state });
      } catch (err) {
        sendTeamError(reply, err);
      }
    },
  );

  app.get<{ Params: { teamId: string }; Querystring: { playerId: string } }>(
    '/api/teams/:teamId/state',
    async (req, reply) => {
      const { teamId } = req.params;
      const { playerId } = req.query;
      try {
        requirePlayerOnTeam(teamId, playerId);
        reply.send(getTeamState(teamId));
      } catch (err) {
        sendTeamError(reply, err);
      }
    },
  );

  app.post<{
    Params: { teamId: string };
    Body: { playerId: string; locationId: string; answer: string; followUpAnswer?: string };
  }>('/api/teams/:teamId/answer', async (req, reply) => {
    const { teamId } = req.params;
    const { playerId, locationId, answer, followUpAnswer } = req.body ?? ({} as never);
    try {
      const state = submitAnswer({ teamId, playerId, locationId, answer, followUpAnswer });
      reply.send(state);
    } catch (err) {
      sendTeamError(reply, err);
    }
  });

  app.post<{ Params: { teamId: string }; Body: { playerId: string } }>(
    '/api/teams/:teamId/finale',
    async (req, reply) => {
      const { teamId } = req.params;
      const { playerId } = req.body ?? ({} as never);
      try {
        reply.send(submitFinale(teamId, playerId));
      } catch (err) {
        sendTeamError(reply, err);
      }
    },
  );

  app.post<{ Params: { teamId: string }; Body: { playerId: string; lat: number; lng: number } }>(
    '/api/teams/:teamId/location',
    async (req, reply) => {
      const { teamId } = req.params;
      const { playerId, lat, lng } = req.body ?? ({} as never);
      try {
        reply.send(updateLocation(teamId, playerId, lat, lng));
      } catch (err) {
        sendTeamError(reply, err);
      }
    },
  );

  /** Un-solves everything for this team, for testing — any player on the team can trigger it for their own team. */
  app.post<{ Params: { teamId: string }; Body: { playerId: string } }>(
    '/api/teams/:teamId/reset',
    async (req, reply) => {
      const { teamId } = req.params;
      const { playerId } = req.body ?? ({} as never);
      try {
        reply.send(resetProgress(teamId, playerId));
      } catch (err) {
        sendTeamError(reply, err);
      }
    },
  );

  app.get<{ Params: { teamId: string }; Querystring: { playerId: string } }>(
    '/api/teams/:teamId/stream',
    async (req, reply) => {
      const { teamId } = req.params;
      const { playerId } = req.query;
      try {
        requirePlayerOnTeam(teamId, playerId);
      } catch (err) {
        sendTeamError(reply, err);
        return;
      }

      reply.raw.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });

      const send = (state: ReturnType<typeof getTeamState>) => {
        reply.raw.write(`data: ${JSON.stringify(state)}\n\n`);
      };

      send(getTeamState(teamId));
      const unsubscribe = subscribeTeamState(teamId, send);
      const heartbeat = setInterval(() => reply.raw.write(': ping\n\n'), 20000);

      req.raw.on('close', () => {
        clearInterval(heartbeat);
        unsubscribe();
      });
    },
  );
}
