import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Pencil, Trash2, UserPlus, UserMinus, Medal, Trophy, Swords, Users, Crosshair, BarChart2, Crown } from 'lucide-react';
import { getChampionship, getChampionshipTeams, enrollTeam, removeTeam } from '../api/championships';
import { getTeams } from '../api/teams';
import { getMatches, deleteMatch } from '../api/matches';
import { getStats } from '../api/stats';
import type { Match, StandingRow } from '../types';
import { STATUS_LABELS, STATUS_COLORS } from '../types';
import { Button, Card, Badge, Select, Spinner, EmptyState, TeamEmblem } from '../components/ui';

type Tab = 'standings' | 'matches' | 'killers' | 'teamstats' | 'teams';

function buildStandings(matches: Match[], threshold: number): StandingRow[] {
  const map = new Map<string, { teamId: string; teamName: string; teamEmblemPath: string | null; total: number }>();
  for (const m of matches) {
    for (const r of m.results) {
      const prev = map.get(r.teamId) ?? { teamId: r.teamId, teamName: r.teamName, teamEmblemPath: r.teamEmblemPath, total: 0 };
      prev.total += Number(r.points);
      map.set(r.teamId, prev);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.total - a.total)
    .map((row, i) => ({
      rank: i + 1, ...row,
      totalPoints: row.total,
      matchPointReached: row.total >= threshold,
    }));
}

function RankMedal({ rank, champion = false }: { rank: number; champion?: boolean }) {
  if (rank === 1 && champion) return <Crown size={15} className="text-yellow-400" />;
  if (rank === 1) return <Medal size={14} className="text-yellow-400" />;
  if (rank === 2) return <Medal size={14} className="text-gray-300" />;
  if (rank === 3) return <Medal size={14} className="text-amber-600" />;
  return <span className="text-gray-500 text-xs font-mono w-4 text-center inline-block">{rank}</span>;
}

export default function ChampionshipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('standings');
  const [selectedTeam, setSelectedTeam] = useState('');

  const { data: champ, isLoading: loadingChamp } = useQuery({
    queryKey: ['championships', id],
    queryFn: () => getChampionship(id!),
  });
  const { data: enrolledTeams = [], isLoading: loadingEnrolled } = useQuery({
    queryKey: ['championships', id, 'teams'],
    queryFn: () => getChampionshipTeams(id!),
  });
  const { data: allTeams = [] } = useQuery({ queryKey: ['teams'], queryFn: getTeams });
  const { data: matches = [], isLoading: loadingMatches } = useQuery({
    queryKey: ['matches', id],
    queryFn: () => getMatches(id!),
  });
  const { data: stats } = useQuery({
    queryKey: ['stats', id],
    queryFn: () => getStats(id!),
  });

  const enrollMutation = useMutation({
    mutationFn: (teamId: string) => enrollTeam(id!, teamId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['championships', id, 'teams'] });
      qc.invalidateQueries({ queryKey: ['championships', id] });
      setSelectedTeam('');
    },
  });
  const removeTeamMutation = useMutation({
    mutationFn: (teamId: string) => removeTeam(id!, teamId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['championships', id, 'teams'] });
      qc.invalidateQueries({ queryKey: ['championships', id] });
    },
  });
  const deleteMatchMutation = useMutation({
    mutationFn: (matchId: string) => deleteMatch(id!, matchId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches', id] });
      qc.invalidateQueries({ queryKey: ['championships', id] });
      qc.invalidateQueries({ queryKey: ['stats', id] });
    },
  });

  if (loadingChamp) return <Spinner />;
  if (!champ) return <p className="text-gray-500">Campeonato não encontrado.</p>;

  const enrolledIds = new Set(enrolledTeams.map(t => t.id));
  const availableTeams = allTeams.filter(t => !enrolledIds.has(t.id));
  const standings = buildStandings(matches, champ.matchPointThreshold);

  const TABS = [
    { id: 'standings' as Tab, label: 'Classificação', icon: Trophy,    count: standings.length },
    { id: 'matches'   as Tab, label: 'Jogos',          icon: Swords,    count: matches.length },
    { id: 'killers'   as Tab, label: 'Artilheiros',    icon: Crosshair, count: stats?.topKillers.length ?? 0 },
    { id: 'teamstats' as Tab, label: 'Stats Times',    icon: BarChart2, count: stats?.teamStats.length ?? 0 },
    { id: 'teams'     as Tab, label: 'Times inscritos', icon: Users,    count: enrolledTeams.length },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* ── Header ──────────────────────────────────────────── */}
      <div className="flex items-start gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mt-1 text-gray-500 hover:text-white transition-colors flex-shrink-0"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-black leading-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {champ.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-xs text-gray-500">{champ.formatLabel}</span>
            <span className="text-gray-700">·</span>
            <span className="text-xs text-gray-500">Match Point: <strong className="text-[#75c017]">{champ.matchPointThreshold} pts</strong></span>
            {champ.startDate && (
              <>
                <span className="text-gray-700">·</span>
                <span className="text-xs text-gray-500">{new Date(champ.startDate).toLocaleDateString('pt-BR')}</span>
              </>
            )}
            <Badge className={`${STATUS_COLORS[champ.status]} bg-white/5`}>
              {STATUS_LABELS[champ.status]}
            </Badge>
          </div>
        </div>

        {/* CTAs sempre visíveis */}
        <div className="flex gap-2 flex-shrink-0">
          <Button variant="ghost" onClick={() => setTab('teams')}>
            <Users size={14} /> Times ({enrolledTeams.length})
          </Button>
          <Link to={`/championships/${id}/matches/new`}>
            <Button
              disabled={enrolledTeams.length === 0 || champ.status === 2}
              title={champ.status === 2 ? 'Campeonato finalizado' : enrolledTeams.length === 0 ? 'Inscreva times primeiro' : ''}
            >
              <Plus size={14} /> Lançar Jogo
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Tabs ────────────────────────────────────────────── */}
      <div
        className="flex gap-1 mb-5 p-1 rounded-xl"
        style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id
                ? 'bg-[#75c017] text-black'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            <t.icon size={14} />
            {t.label}
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                tab === t.id ? 'bg-black/20 text-black' : 'bg-white/10 text-gray-400'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Tab: Classificação ──────────────────────────────── */}
      {tab === 'standings' && (
        <div>
          {loadingMatches && <Spinner />}
          {!loadingMatches && standings.length === 0 && (
            <div className="py-8">
              {/* Guia de passos */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                {[
                  {
                    step: 1, done: enrolledTeams.length > 0,
                    label: 'Inscrever times', desc: `${enrolledTeams.length} time(s) inscrito(s)`,
                    action: () => setTab('teams'), actionLabel: enrolledTeams.length > 0 ? 'Gerenciar' : 'Inscrever agora',
                  },
                  {
                    step: 2, done: false,
                    label: 'Lançar jogo', desc: 'Registre posição e kills de cada time',
                    action: null, actionLabel: 'Lançar Jogo',
                    link: enrolledTeams.length > 0 ? `/championships/${id}/matches/new` : undefined,
                    disabled: enrolledTeams.length === 0,
                  },
                  {
                    step: 3, done: false,
                    label: 'Ver classificação', desc: 'A tabela atualiza automaticamente',
                    action: null, actionLabel: null,
                  },
                ].map(s => (
                  <div
                    key={s.step}
                    className={`rounded-xl p-4 flex flex-col gap-2 ${s.done ? 'border-[#75c017]/30' : 'border-white/07'}`}
                    style={{ background: s.done ? 'rgba(117,192,23,0.07)' : '#161616', border: `1px solid ${s.done ? 'rgba(117,192,23,0.3)' : 'rgba(255,255,255,0.07)'}` }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0"
                        style={{ background: s.done ? '#75c017' : 'rgba(255,255,255,0.1)', color: s.done ? '#000' : '#666', fontFamily: 'Poppins, sans-serif' }}
                      >
                        {s.done ? '✓' : s.step}
                      </span>
                      <span className="text-sm font-semibold" style={{ fontFamily: 'Poppins, sans-serif', color: s.done ? '#75c017' : '#fff' }}>
                        {s.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{s.desc}</p>
                    {s.link ? (
                      <Link to={s.link}>
                        <Button size="sm" disabled={s.disabled} className="mt-1 w-full justify-center">
                          <Plus size={12} /> {s.actionLabel}
                        </Button>
                      </Link>
                    ) : s.action ? (
                      <Button size="sm" variant={s.done ? 'ghost' : 'primary'} onClick={s.action} className="mt-1">
                        {s.actionLabel}
                      </Button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )}

          {standings.length > 0 && (
            <Card className="overflow-hidden p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th className="px-5 py-3 text-left text-xs text-gray-500 font-medium w-10">#</th>
                    <th className="px-5 py-3 text-left text-xs text-gray-500 font-medium">Time</th>
                    <th className="px-5 py-3 text-right text-xs text-gray-500 font-medium">Pontos totais</th>
                    <th className="px-5 py-3 text-right text-xs text-gray-500 font-medium w-28">Match Point</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map(row => (
                    <tr
                      key={row.teamId}
                      className={`transition-colors ${row.matchPointReached ? 'bg-yellow-400/5 hover:bg-yellow-400/8' : 'hover:bg-white/2'}`}
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-center">
                          <RankMedal rank={row.rank} champion={champ.status === 2} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <TeamEmblem path={row.teamEmblemPath} name={row.teamName} size={28} />
                          <span className="font-semibold">{row.teamName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="font-black text-[#75c017] text-base" style={{ fontFamily: 'Poppins, sans-serif' }}>
                          {row.totalPoints.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {row.matchPointReached
                          ? <Badge className="bg-yellow-400/20 text-yellow-400 font-bold">✓ MP</Badge>
                          : <span className="text-gray-600 text-xs">{(champ.matchPointThreshold - row.totalPoints).toFixed(2)} pts</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}

      {/* ── Tab: Jogos ──────────────────────────────────────── */}
      {tab === 'matches' && (
        <div>
          <div className="flex justify-end mb-3">
            {enrolledTeams.length > 0 && (
              <Link to={`/championships/${id}/matches/new`}>
                <Button><Plus size={14} /> Lançar Jogo</Button>
              </Link>
            )}
          </div>

          {loadingMatches && <Spinner />}
          {!loadingMatches && matches.length === 0 && (
            <div className="text-center py-16">
              <Swords size={40} className="text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 text-sm mb-4">
                {enrolledTeams.length === 0 ? 'Inscreva times antes de lançar jogos.' : 'Nenhum jogo lançado ainda.'}
              </p>
              {enrolledTeams.length > 0 && (
                <Link to={`/championships/${id}/matches/new`}>
                  <Button><Plus size={14} /> Lançar Primeiro Jogo</Button>
                </Link>
              )}
            </div>
          )}

          <div className="flex flex-col gap-3">
            {matches.map(m => {
              const top3 = [...m.results]
                .filter(r => r.position != null)
                .sort((a, b) => (a.position ?? 99) - (b.position ?? 99))
                .slice(0, 3);
              return (
                <Card key={m.id} className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 font-black text-lg"
                    style={{
                      background: 'rgba(117,192,23,0.1)',
                      color: '#75c017',
                      fontFamily: 'Poppins, sans-serif',
                    }}
                  >
                    #{m.gameNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold mb-1">Jogo #{m.gameNumber}</p>
                    <div className="flex items-center gap-3">
                      {top3.map((r, i) => (
                        <div key={r.teamId} className="flex items-center gap-1">
                          <span className="text-[10px] text-gray-600">{i + 1}º</span>
                          <TeamEmblem path={r.teamEmblemPath} name={r.teamName} size={16} />
                          <span className="text-xs text-gray-400">{r.teamName}</span>
                          <span className="text-xs text-[#75c017]">{r.points.toFixed(1)}pts</span>
                        </div>
                      ))}
                      {top3.length === 0 && <span className="text-xs text-gray-600">{m.results.length} times</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/championships/${id}/matches/${m.id}/edit`}>
                      <Button variant="ghost" size="sm"><Pencil size={13} /></Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => { if (confirm(`Excluir Jogo #${m.gameNumber}?`)) deleteMatchMutation.mutate(m.id); }}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Tab: Artilheiros ────────────────────────────────── */}
      {tab === 'killers' && (
        <div>
          {!stats && <Spinner />}
          {stats && stats.topKillers.length === 0 && (
            <EmptyState message="Nenhum dado de kills ainda. Lance jogos com kills por jogador." />
          )}
          {stats && stats.topKillers.length > 0 && (
            <Card className="overflow-hidden p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th className="px-5 py-3 text-left text-xs text-gray-500 font-medium w-10">#</th>
                    <th className="px-5 py-3 text-left text-xs text-gray-500 font-medium">Jogador</th>
                    <th className="px-5 py-3 text-left text-xs text-gray-500 font-medium">Time</th>
                    <th className="px-5 py-3 text-right text-xs text-gray-500 font-medium">Total</th>
                    <th className="px-5 py-3 text-right text-xs text-gray-500 font-medium">Jogos</th>
                    <th className="px-5 py-3 text-right text-xs text-gray-500 font-medium">Média</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topKillers.map(row => (
                    <tr
                      key={row.playerId}
                      className="hover:bg-white/2 transition-colors"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-center">
                          <RankMedal rank={row.rank} champion={champ.status === 2} />
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="font-semibold text-white">{row.playerName}</span>
                        {row.playerNickname && (
                          <span className="text-xs text-[#75c017] ml-1">"{row.playerNickname}"</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <TeamEmblem path={row.teamEmblemPath} name={row.teamName} size={20} />
                          <span className="text-sm text-gray-400">{row.teamName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="font-black text-[#75c017]" style={{ fontFamily: 'Poppins, sans-serif' }}>
                          {row.totalKills}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right text-gray-400">{row.matchesPlayed}</td>
                      <td className="px-5 py-3 text-right text-gray-300">{Number(row.avgKills).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}

      {/* ── Tab: Stats Times ────────────────────────────────── */}
      {tab === 'teamstats' && (
        <div>
          {!stats && <Spinner />}
          {stats && stats.teamStats.length === 0 && (
            <EmptyState message="Nenhum dado de estatísticas ainda. Lance jogos primeiro." />
          )}
          {stats && stats.teamStats.length > 0 && (
            <Card className="overflow-hidden p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th className="px-5 py-3 text-left text-xs text-gray-500 font-medium">Time</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium" title="Partidas jogadas">PJ</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium" title="Vitórias (1º lugar)">V</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium" title="Top 5">T5</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium" title="Top 10">T10</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium">Méd.Pts</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium">Méd.Kills</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium">Melhor</th>
                    <th className="px-4 py-3 text-right text-xs text-gray-500 font-medium">T.Kills</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.teamStats.map(row => (
                    <tr
                      key={row.teamId}
                      className="hover:bg-white/2 transition-colors"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <TeamEmblem path={row.teamEmblemPath} name={row.teamName} size={24} />
                          <span className="font-semibold">{row.teamName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400">{row.matchesPlayed}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={row.wins > 0 ? 'text-yellow-400 font-bold' : 'text-gray-600'}>{row.wins}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-300">{row.top5}</td>
                      <td className="px-4 py-3 text-right text-gray-400">{row.top10}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-bold text-[#75c017]">{Number(row.avgPoints).toFixed(2)}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-300">{Number(row.avgKills).toFixed(1)}</td>
                      <td className="px-4 py-3 text-right text-gray-300">{Number(row.bestScore).toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-gray-400">{row.totalKills}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}

      {/* ── Tab: Times inscritos ────────────────────────────── */}
      {tab === 'teams' && (
        <div>
          {/* Inscrever time */}
          {allTeams.length === 0 ? (
            <Card className="mb-4">
              <p className="text-sm text-gray-400">
                Nenhum time cadastrado.{' '}
                <button
                  onClick={() => navigate('/teams')}
                  className="text-[#75c017] hover:underline"
                >
                  Cadastre times primeiro →
                </button>
              </p>
            </Card>
          ) : availableTeams.length > 0 && (
            <Card className="mb-4">
              <p className="text-xs text-gray-400 mb-3 font-medium">Inscrever time no campeonato</p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Select
                    options={[
                      { value: '', label: 'Selecionar time...' },
                      ...availableTeams.map(t => ({ value: t.id, label: t.name })),
                    ]}
                    value={selectedTeam}
                    onChange={setSelectedTeam}
                  />
                </div>
                <Button
                  disabled={!selectedTeam || enrollMutation.isPending}
                  onClick={() => selectedTeam && enrollMutation.mutate(selectedTeam)}
                >
                  <UserPlus size={14} /> Inscrever
                </Button>
              </div>
            </Card>
          )}

          {availableTeams.length === 0 && allTeams.length > 0 && (
            <p className="text-xs text-gray-500 mb-4">Todos os times já estão inscritos.</p>
          )}

          {loadingEnrolled && <Spinner />}
          {!loadingEnrolled && enrolledTeams.length === 0 && (
            <EmptyState message="Nenhum time inscrito ainda. Use o campo acima para inscrever." />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {enrolledTeams.map(t => (
              <Card key={t.id} className="flex items-center gap-3">
                <TeamEmblem path={t.emblemPath} name={t.name} size={36} />
                <span className="flex-1 font-semibold text-sm truncate">{t.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  title="Remover do campeonato"
                  onClick={() => { if (confirm(`Remover "${t.name}" do campeonato?`)) removeTeamMutation.mutate(t.id); }}
                >
                  <UserMinus size={13} />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
