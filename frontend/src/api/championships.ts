import api from './client';
import type { Championship, Team } from '../types';

export const getChampionships = () =>
  api.get<Championship[]>('/championships').then(r => r.data);

export const getChampionship = (id: string) =>
  api.get<Championship>(`/championships/${id}`).then(r => r.data);

export const createChampionship = (data: {
  name: string;
  format: number;
  startDate: string | null;
  matchPointThreshold: number;
}) => api.post<Championship>('/championships', data).then(r => r.data);

export const updateChampionship = (
  id: string,
  data: { name: string; startDate: string | null; matchPointThreshold: number; status: number }
) => api.put<Championship>(`/championships/${id}`, data).then(r => r.data);

export const deleteChampionship = (id: string) =>
  api.delete(`/championships/${id}`);

export const getChampionshipTeams = (championshipId: string) =>
  api.get<Team[]>(`/championships/${championshipId}/teams`).then(r => r.data);

export const enrollTeam = (championshipId: string, teamId: string) =>
  api.post(`/championships/${championshipId}/teams`, { teamId });

export const removeTeam = (championshipId: string, teamId: string) =>
  api.delete(`/championships/${championshipId}/teams/${teamId}`);
