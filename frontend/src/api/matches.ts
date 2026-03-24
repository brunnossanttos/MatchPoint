import api from './client';
import type { Match } from '../types';

export interface PlayerKillInput {
  playerId: string;
  kills: number;
}

export interface TeamResultInput {
  teamId: string;
  position: number | null;
  playerKills: PlayerKillInput[];
  killsOverride: number | null;
}

export interface CreateMatchPayload {
  gameNumber: number;
  results: TeamResultInput[];
}

export const getMatches = (championshipId: string) =>
  api.get<Match[]>(`/championships/${championshipId}/matches`).then(r => r.data);

export const createMatch = (championshipId: string, data: CreateMatchPayload) =>
  api.post<Match>(`/championships/${championshipId}/matches`, data).then(r => r.data);

export const updateMatch = (championshipId: string, matchId: string, data: CreateMatchPayload) =>
  api.put<Match>(`/championships/${championshipId}/matches/${matchId}`, data).then(r => r.data);

export const deleteMatch = (championshipId: string, matchId: string) =>
  api.delete(`/championships/${championshipId}/matches/${matchId}`);
