import api from './client';
import type { Team } from '../types';

export const getTeams = () =>
  api.get<Team[]>('/teams').then(r => r.data);

export const getTeam = (id: string) =>
  api.get<Team>(`/teams/${id}`).then(r => r.data);

export const createTeam = (data: { name: string }) =>
  api.post<Team>('/teams', data).then(r => r.data);

export const updateTeam = (id: string, data: { name: string }) =>
  api.put<Team>(`/teams/${id}`, data).then(r => r.data);

export const deleteTeam = (id: string) =>
  api.delete(`/teams/${id}`);

export const uploadEmblem = (id: string, file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<Team>(`/teams/${id}/emblem`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};
