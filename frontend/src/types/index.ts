export type ChampionshipFormat = 0 | 1 | 2; // BR_Quads | BR_Trios | Resurgence_Trios
export type ChampionshipStatus = 0 | 1 | 2;  // Open | InProgress | Finished

export interface Championship {
  id: string;
  name: string;
  format: ChampionshipFormat;
  formatLabel: string;
  startDate: string | null;
  matchPointThreshold: number;
  status: ChampionshipStatus;
  teamCount: number;
  matchCount: number;
}

export interface Team {
  id: string;
  name: string;
  emblemPath: string | null;
}

export interface PlayerKillDto {
  playerId: string;
  playerName: string;
  playerNickname: string | null;
  kills: number;
}

export interface TeamResultDto {
  id: string;
  teamId: string;
  teamName: string;
  teamEmblemPath: string | null;
  position: number | null;
  kills: number;
  points: number;
  playerKills: PlayerKillDto[];
}

export interface Match {
  id: string;
  gameNumber: number;
  championshipId: string;
  results: TeamResultDto[];
}

export interface Player {
  id: string;
  name: string;
  nickname: string | null;
  activisionId: string | null;
  teamId: string;
}

export interface StandingRow {
  rank: number;
  teamId: string;
  teamName: string;
  teamEmblemPath: string | null;
  totalPoints: number;
  matchPointReached: boolean;
}

export const FORMAT_LABELS: Record<number, string> = {
  0: 'BR Quads',
  1: 'BR Trios',
  2: 'Resurgence Trios',
};

export const STATUS_LABELS: Record<number, string> = {
  0: 'Aberto',
  1: 'Em andamento',
  2: 'Finalizado',
};

export const STATUS_COLORS: Record<number, string> = {
  0: 'text-blue-400',
  1: 'text-[#75c017]',
  2: 'text-gray-400',
};
