import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient, useQueries } from '@tanstack/react-query';
import { ArrowLeft, Save, Users } from 'lucide-react';
import { getChampionship, getChampionshipTeams } from '../api/championships';
import { getMatches, createMatch, updateMatch } from '../api/matches';
import { getPlayers } from '../api/players';
import type { Player } from '../types';
import { Button, Input, Card, Spinner, TeamEmblem } from '../components/ui';

interface PlayerRow {
  playerId: string;
  playerName: string;
  playerNickname: string | null;
  kills: string;
}

interface TeamRow {
  teamId: string;
  teamName: string;
  teamEmblemPath: string | null;
  position: string;
  hasPlayers: boolean;
  players: PlayerRow[];
  killsOverride: string; // usado quando sem jogadores
}

export default function MatchFormPage() {
  const { id: championshipId, matchId } = useParams<{ id: string; matchId?: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isEdit = !!matchId;

  const { data: champ } = useQuery({
    queryKey: ['championships', championshipId],
    queryFn: () => getChampionship(championshipId!),
  });

  const { data: enrolledTeams = [], isLoading: loadingTeams } = useQuery({
    queryKey: ['championships', championshipId, 'teams'],
    queryFn: () => getChampionshipTeams(championshipId!),
  });

  const { data: matches, isLoading: loadingMatches } = useQuery({
    queryKey: ['matches', championshipId],
    queryFn: () => getMatches(championshipId!),
  });

  // Carrega jogadores de todos os times em paralelo
  const playerQueries = useQueries({
    queries: enrolledTeams.map(t => ({
      queryKey: ['players', t.id],
      queryFn: () => getPlayers(t.id),
      enabled: enrolledTeams.length > 0,
    })),
  });

  const [gameNumber, setGameNumber] = useState('');
  const [rows, setRows] = useState<TeamRow[]>([]);
  const [initialized, setInitialized] = useState(false);

  const allPlayersLoaded = playerQueries.length > 0 && playerQueries.every(q => !q.isLoading);

  useEffect(() => {
    if (initialized || !allPlayersLoaded || enrolledTeams.length === 0) return;

    const playersByTeam = new Map<string, Player[]>();
    enrolledTeams.forEach((t, i) => {
      playersByTeam.set(t.id, playerQueries[i]?.data ?? []);
    });

    if (isEdit && matches) {
      const match = matches.find(m => m.id === matchId);
      if (!match) return;
      setGameNumber(String(match.gameNumber));
      setRows(
        enrolledTeams.map(t => {
          const teamResult = match.results.find(r => r.teamId === t.id);
          const players = playersByTeam.get(t.id) ?? [];
          const playerKillMap = new Map((teamResult?.playerKills ?? []).map(pk => [pk.playerId, pk.kills]));
          return {
            teamId: t.id,
            teamName: t.name,
            teamEmblemPath: t.emblemPath,
            position: teamResult?.position != null ? String(teamResult.position) : '',
            hasPlayers: players.length > 0,
            players: players.map(p => ({
              playerId: p.id,
              playerName: p.name,
              playerNickname: p.nickname,
              kills: String(playerKillMap.get(p.id) ?? 0),
            })),
            killsOverride: players.length === 0 ? String(teamResult?.kills ?? 0) : '0',
          };
        })
      );
      setInitialized(true);
    } else if (!isEdit) {
      const nextGame = (matches?.length ?? 0) + 1;
      setGameNumber(String(nextGame));
      setRows(
        enrolledTeams.map(t => {
          const players = playersByTeam.get(t.id) ?? [];
          return {
            teamId: t.id,
            teamName: t.name,
            teamEmblemPath: t.emblemPath,
            position: '',
            hasPlayers: players.length > 0,
            players: players.map(p => ({
              playerId: p.id,
              playerName: p.name,
              playerNickname: p.nickname,
              kills: '0',
            })),
            killsOverride: '0',
          };
        })
      );
      setInitialized(true);
    }
  }, [allPlayersLoaded, enrolledTeams, matches, isEdit, matchId, initialized]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        gameNumber: Number(gameNumber),
        results: rows.map(row => ({
          teamId: row.teamId,
          position: row.position ? Number(row.position) : null,
          playerKills: row.hasPlayers
            ? row.players.map(p => ({ playerId: p.playerId, kills: Number(p.kills) || 0 }))
            : [],
          killsOverride: !row.hasPlayers ? (Number(row.killsOverride) || 0) : null,
        })),
      };
      return isEdit
        ? updateMatch(championshipId!, matchId!, payload)
        : createMatch(championshipId!, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches', championshipId] });
      qc.invalidateQueries({ queryKey: ['championships', championshipId] });
      qc.invalidateQueries({ queryKey: ['stats', championshipId] });
      navigate(`/championships/${championshipId}`);
    },
  });

  function setPosition(teamIdx: number, value: string) {
    setRows(prev => prev.map((r, i) => i === teamIdx ? { ...r, position: value } : r));
  }

  function setPlayerKills(teamIdx: number, playerIdx: number, value: string) {
    setRows(prev => prev.map((r, i) => {
      if (i !== teamIdx) return r;
      return {
        ...r,
        players: r.players.map((p, j) => j === playerIdx ? { ...p, kills: value } : p),
      };
    }));
  }

  function setKillsOverride(teamIdx: number, value: string) {
    setRows(prev => prev.map((r, i) => i === teamIdx ? { ...r, killsOverride: value } : r));
  }

  function teamTotalKills(row: TeamRow) {
    if (row.hasPlayers) return row.players.reduce((s, p) => s + (Number(p.kills) || 0), 0);
    return Number(row.killsOverride) || 0;
  }

  const isLoading = loadingTeams || loadingMatches || !allPlayersLoaded;
  if (isLoading && enrolledTeams.length === 0) return <Spinner />;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-white transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {isEdit ? 'Editar Resultado' : 'Lançar Resultado'}
          </h1>
          <p className="text-xs text-gray-500">{champ?.name}</p>
        </div>
      </div>

      {/* Número do jogo */}
      <Card className="mb-4">
        <Input
          label="Número do Jogo"
          type="number"
          min={1}
          value={gameNumber}
          onChange={e => setGameNumber(e.target.value)}
          className="w-40"
        />
      </Card>

      {isLoading && <Spinner />}

      {/* Times */}
      <div className="flex flex-col gap-4 mb-6">
        {rows.map((row, ti) => {
          const totalKills = teamTotalKills(row);
          return (
            <Card key={row.teamId} className="p-0 overflow-hidden">
              {/* Cabeçalho do time */}
              <div
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
              >
                <TeamEmblem path={row.teamEmblemPath} name={row.teamName} size={32} />
                <div className="flex-1">
                  <span className="font-semibold text-sm" style={{ fontFamily: 'Poppins, sans-serif' }}>
                    {row.teamName}
                  </span>
                  {row.hasPlayers && (
                    <span className="text-xs text-gray-500 ml-2">
                      {row.players.length} jogadores · {totalKills} kills totais
                    </span>
                  )}
                </div>
                {/* Posição */}
                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-500">Posição</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="—"
                    value={row.position}
                    onChange={e => setPosition(ti, e.target.value)}
                    className="w-16 bg-[#1e1e1e] border border-white/10 rounded px-2 py-1.5 text-center text-sm text-white outline-none focus:border-[#75c017]/60 transition-colors"
                  />
                </div>
              </div>

              {/* Kills por jogador */}
              {row.hasPlayers ? (
                <div className="divide-y divide-white/5">
                  {row.players.map((p, pi) => (
                    <div key={p.playerId} className="flex items-center gap-3 px-4 py-2.5">
                      <div className="flex-1 min-w-0">
                        <span className="text-sm text-white">{p.playerName}</span>
                        {p.playerNickname && (
                          <span className="text-xs text-[#75c017] ml-1">"{p.playerNickname}"</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-500">Kills</label>
                        <input
                          type="number"
                          min={0}
                          value={p.kills}
                          onChange={e => setPlayerKills(ti, pi, e.target.value)}
                          onFocus={e => e.target.select()}
                          className="w-16 bg-[#1e1e1e] border border-white/10 rounded px-2 py-1.5 text-center text-sm text-white outline-none focus:border-[#75c017]/60 transition-colors"
                        />
                      </div>
                    </div>
                  ))}
                  {/* Total do time */}
                  <div className="flex items-center justify-end gap-2 px-4 py-2 bg-[#75c017]/5">
                    <span className="text-xs text-gray-500">Total kills do time:</span>
                    <span className="text-sm font-bold text-[#75c017]">{totalKills}</span>
                  </div>
                </div>
              ) : (
                /* Time sem jogadores cadastrados */
                <div className="flex items-center gap-3 px-4 py-3">
                  <Users size={14} className="text-gray-600" />
                  <span className="text-xs text-gray-500 flex-1">
                    Sem jogadores cadastrados —{' '}
                    <button
                      className="text-[#75c017] hover:underline"
                      onClick={() => navigate('/teams')}
                    >
                      adicionar jogadores ao time
                    </button>
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500">Kills totais</label>
                    <input
                      type="number"
                      min={0}
                      value={row.killsOverride}
                      onChange={e => setKillsOverride(ti, e.target.value)}
                      onFocus={e => e.target.select()}
                      className="w-16 bg-[#1e1e1e] border border-white/10 rounded px-2 py-1.5 text-center text-sm text-white outline-none focus:border-[#75c017]/60 transition-colors"
                    />
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => navigate(-1)}>Cancelar</Button>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !initialized}>
          <Save size={14} />
          {saveMutation.isPending ? 'Salvando...' : 'Salvar Resultado'}
        </Button>
      </div>
    </div>
  );
}
