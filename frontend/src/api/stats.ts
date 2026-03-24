import api from './client';

export interface KillsRankingRow {
  rank: number;
  playerId: string;
  playerName: string;
  playerNickname: string | null;
  teamId: string;
  teamName: string;
  teamEmblemPath: string | null;
  totalKills: number;
  matchesPlayed: number;
  avgKills: number;
}

export interface TeamStatsRow {
  teamId: string;
  teamName: string;
  teamEmblemPath: string | null;
  matchesPlayed: number;
  wins: number;
  top5: number;
  top10: number;
  avgPoints: number;
  avgKills: number;
  bestScore: number;
  totalKills: number;
}

export interface ChampionshipStats {
  topKillers: KillsRankingRow[];
  teamStats: TeamStatsRow[];
}

export const getStats = (championshipId: string) =>
  api.get<ChampionshipStats>(`/championships/${championshipId}/stats`).then(r => r.data);
