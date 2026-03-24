import api from './client';
import type { Player } from '../types';

export const getPlayers = (teamId: string) =>
  api.get<Player[]>(`/teams/${teamId}/players`).then(r => r.data);

export const createPlayer = (teamId: string, data: { name: string; nickname?: string; activisionId?: string }) =>
  api.post<Player>(`/teams/${teamId}/players`, data).then(r => r.data);

export const updatePlayer = (teamId: string, playerId: string, data: { name: string; nickname?: string; activisionId?: string }) =>
  api.put<Player>(`/teams/${teamId}/players/${playerId}`, data).then(r => r.data);

export const deletePlayer = (teamId: string, playerId: string) =>
  api.delete(`/teams/${teamId}/players/${playerId}`);
