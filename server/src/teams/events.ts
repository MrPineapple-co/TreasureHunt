import { EventEmitter } from 'node:events';
import type { TeamState } from './types';

/** One emitter for the whole process; SSE handlers subscribe by teamId. */
const bus = new EventEmitter();
bus.setMaxListeners(0);

export function publishTeamState(teamId: string, state: TeamState) {
  bus.emit(`team:${teamId}`, state);
}

export function subscribeTeamState(teamId: string, listener: (state: TeamState) => void): () => void {
  const event = `team:${teamId}`;
  bus.on(event, listener);
  return () => bus.off(event, listener);
}

export function publishLeaderboard(states: TeamState[]) {
  bus.emit('leaderboard', states);
}

export function subscribeLeaderboard(listener: (states: TeamState[]) => void): () => void {
  bus.on('leaderboard', listener);
  return () => bus.off('leaderboard', listener);
}
