import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Trophy, Users, Swords, ChevronRight, Zap } from 'lucide-react';
import { getChampionships } from '../api/championships';
import { getTeams } from '../api/teams';
import { STATUS_LABELS, STATUS_COLORS } from '../types';

const PROS = [
  { name: 'Biffle',      role: 'Fragger',  initials: 'BF', color: '#75c017' },
  { name: 'N4nofps',    role: 'IGL',       initials: 'N4', color: '#3b82f6' },
  { name: 'Soka',       role: 'Support',   initials: 'SK', color: '#f59e0b' },
  { name: 'Newbz',      role: 'Fragger',   initials: 'NB', color: '#ec4899' },
  { name: 'Jukeyz',     role: 'IGL',       initials: 'JK', color: '#8b5cf6' },
  { name: 'Destroy',    role: 'Sniper',    initials: 'DS', color: '#ef4444' },
  { name: 'Tommey',     role: 'Fragger',   initials: 'TM', color: '#06b6d4' },
  { name: 'Metaphor',   role: 'Fragger',   initials: 'MT', color: '#f97316' },
  { name: 'Aydan',      role: 'Fragger',   initials: 'AY', color: '#a855f7' },
  { name: 'HusKerrs',   role: 'Streamer',  initials: 'HK', color: '#14b8a6' },
  { name: 'IceManIsaac', role: 'Streamer', initials: 'II', color: '#60a5fa' },
  { name: 'Almond',     role: 'Support',   initials: 'AL', color: '#fb923c' },
];

function ProCard({ pro }: { pro: typeof PROS[0] }) {
  return (
    <div
      className="relative rounded-xl overflow-hidden flex flex-col items-center pb-4 pt-4 gap-2 group cursor-default select-none"
      style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-20 rounded-full opacity-15 blur-2xl group-hover:opacity-30 transition-opacity"
        style={{ background: pro.color }}
      />
      <div
        className="relative z-10 w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-xl font-black"
        style={{ border: `2px solid ${pro.color}66`, background: `${pro.color}18`, color: pro.color, fontFamily: 'Poppins, sans-serif' }}
      >
        {pro.initials}
      </div>
      <p className="text-sm font-bold text-white z-10 mt-1" style={{ fontFamily: 'Poppins, sans-serif' }}>
        {pro.name}
      </p>
      <span
        className="text-[10px] font-semibold px-2 py-0.5 rounded-full z-10"
        style={{ background: `${pro.color}22`, color: pro.color }}
      >
        {pro.role}
      </span>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { data: championships = [] } = useQuery({ queryKey: ['championships'], queryFn: getChampionships });
  const { data: teams = [] } = useQuery({ queryKey: ['teams'], queryFn: getTeams });

  const activeChampionships = championships.filter(c => c.status === 1);
  const recentChampionships = [...championships].slice(0, 4);

  return (
    <div className="max-w-5xl mx-auto">

      {/* ── Hero ────────────────────────────────────────────── */}
      <div
        className="relative rounded-2xl overflow-hidden mb-8 px-8 py-12"
        style={{ background: 'linear-gradient(135deg, #111 0%, #0d1a00 60%, #111 100%)' }}
      >
        {/* Glow de fundo */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: '#75c017', transform: 'translate(30%, -30%)' }}
        />
        <div
          className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-5 blur-3xl pointer-events-none"
          style={{ background: '#75c017', transform: 'translate(-30%, 30%)' }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Swords size={20} color="#75c017" />
              <span className="text-xs font-semibold text-[#75c017] tracking-widest uppercase">
                Warzone League Manager
              </span>
            </div>
            <h1
              className="text-4xl font-black mb-3 leading-tight"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              Match<span style={{ color: '#75c017' }}>Point</span>
            </h1>
            <p className="text-gray-400 text-sm leading-relaxed max-w-md">
              Gerencie campeonatos de Call of Duty: Warzone. Cadastre times, lance resultados,
              acompanhe a classificação e saiba quem está no Match Point.
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => navigate('/championships')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                style={{ background: '#75c017', color: '#000' }}
              >
                <Trophy size={15} /> Ver Campeonatos
              </button>
              <button
                onClick={() => navigate('/teams')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border transition-all hover:bg-white/5"
                style={{ borderColor: 'rgba(255,255,255,0.15)', color: '#ccc' }}
              >
                <Users size={15} /> Times
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4 flex-shrink-0">
            {[
              { label: 'Campeonatos', value: championships.length, icon: Trophy, color: '#75c017' },
              { label: 'Times', value: teams.length, icon: Users, color: '#3b82f6' },
              { label: 'Ativos', value: activeChampionships.length, icon: Zap, color: '#f59e0b' },
            ].map(s => (
              <div
                key={s.label}
                className="flex flex-col items-center gap-1 px-5 py-4 rounded-xl min-w-[80px]"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <s.icon size={18} style={{ color: s.color }} />
                <span className="text-2xl font-black" style={{ fontFamily: 'Poppins, sans-serif', color: s.color }}>
                  {s.value}
                </span>
                <span className="text-[10px] text-gray-500 text-center">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Pros em destaque ─────────────────────────────────── */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <span
            className="text-xs font-bold tracking-widest uppercase"
            style={{ color: '#75c017' }}
          >
            Pros em destaque
          </span>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {PROS.map(pro => <ProCard key={pro.name} pro={pro} />)}
        </div>
      </div>

      {/* ── Campeonatos recentes ──────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: '#75c017' }}
            >
              Campeonatos
            </span>
            <div className="flex-1 h-px w-16" style={{ background: 'rgba(255,255,255,0.06)' }} />
          </div>
          <button
            onClick={() => navigate('/championships')}
            className="text-xs text-gray-500 hover:text-[#75c017] transition-colors flex items-center gap-1"
          >
            Ver todos <ChevronRight size={12} />
          </button>
        </div>

        {recentChampionships.length === 0 && (
          <div
            className="rounded-xl px-6 py-8 text-center"
            style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <p className="text-gray-500 text-sm mb-3">Nenhum campeonato ainda.</p>
            <button
              onClick={() => navigate('/championships')}
              className="text-sm font-semibold px-4 py-2 rounded-lg"
              style={{ background: '#75c017', color: '#000' }}
            >
              Criar primeiro campeonato
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {recentChampionships.map(c => (
            <button
              key={c.id}
              onClick={() => navigate(`/championships/${c.id}`)}
              className="text-left rounded-xl px-5 py-4 transition-all hover:border-white/15 group"
              style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p
                    className="font-semibold text-sm text-white mb-1 group-hover:text-[#75c017] transition-colors"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  >
                    {c.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {c.formatLabel} · {c.teamCount} times · {c.matchCount} jogos
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs font-medium ${STATUS_COLORS[c.status]}`}>
                    {STATUS_LABELS[c.status]}
                  </span>
                  <ChevronRight size={14} className="text-gray-600 group-hover:text-[#75c017] transition-colors" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
