import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2, Plus, Upload, ChevronDown, ChevronUp, UserPlus } from 'lucide-react';
import { getTeams, createTeam, updateTeam, deleteTeam, uploadEmblem } from '../api/teams';
import { getPlayers, createPlayer, updatePlayer, deletePlayer } from '../api/players';
import type { Team, Player } from '../types';
import { Button, Input, Modal, Card, PageHeader, Spinner, EmptyState, TeamEmblem } from '../components/ui';

// ─── Player section (lazy-loaded when expanded) ───────────────────────────────
function PlayersSection({ team }: { team: Team }) {
  const qc = useQueryClient();
  const { data: players = [], isLoading } = useQuery({
    queryKey: ['players', team.id],
    queryFn: () => getPlayers(team.id),
  });

  const [modal, setModal] = useState<{ open: boolean; player?: Player }>({ open: false });
  const [form, setForm] = useState({ name: '', nickname: '', activisionId: '' });
  const [error, setError] = useState('');

  const saveMutation = useMutation({
    mutationFn: () =>
      modal.player
        ? updatePlayer(team.id, modal.player.id, form)
        : createPlayer(team.id, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['players', team.id] });
      setModal({ open: false });
    },
    onError: () => setError('Erro ao salvar.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (playerId: string) => deletePlayer(team.id, playerId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['players', team.id] }),
  });

  function openCreate() {
    setForm({ name: '', nickname: '', activisionId: '' });
    setError('');
    setModal({ open: true });
  }

  function openEdit(p: Player) {
    setForm({ name: p.name, nickname: p.nickname ?? '', activisionId: p.activisionId ?? '' });
    setError('');
    setModal({ open: true, player: p });
  }

  return (
    <div
      className="mt-3 pt-3"
      style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 font-medium">
          Jogadores ({players.length})
        </span>
        <Button size="sm" variant="ghost" onClick={openCreate}>
          <UserPlus size={12} /> Adicionar
        </Button>
      </div>

      {isLoading && <p className="text-xs text-gray-600 py-2">Carregando...</p>}

      {!isLoading && players.length === 0 && (
        <p className="text-xs text-gray-600 py-1">Nenhum jogador cadastrado.</p>
      )}

      <div className="flex flex-col gap-1">
        {players.map(p => (
          <div
            key={p.id}
            className="flex items-center gap-2 px-2 py-1.5 rounded"
            style={{ background: 'rgba(255,255,255,0.03)' }}
          >
            <div className="flex-1 min-w-0">
              <span className="text-xs font-medium text-white">{p.name}</span>
              {p.nickname && (
                <span className="text-xs text-[#75c017] ml-1">"{p.nickname}"</span>
              )}
              {p.activisionId && (
                <span className="text-xs text-gray-600 ml-1">· {p.activisionId}</span>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>
              <Pencil size={11} />
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => { if (confirm(`Excluir "${p.name}"?`)) deleteMutation.mutate(p.id); }}
            >
              <Trash2 size={11} />
            </Button>
          </div>
        ))}
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        title={modal.player ? 'Editar Jogador' : 'Adicionar Jogador'}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome completo"
            placeholder="Ex: João Silva"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            error={error}
            autoFocus
          />
          <Input
            label="Nickname"
            placeholder="Ex: xXSniper99Xx"
            value={form.nickname}
            onChange={e => setForm(f => ({ ...f, nickname: e.target.value }))}
          />
          <Input
            label="Activision ID"
            placeholder="Ex: Player#1234567"
            value={form.activisionId}
            onChange={e => setForm(f => ({ ...f, activisionId: e.target.value }))}
          />
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="ghost" onClick={() => setModal({ open: false })}>Cancelar</Button>
            <Button onClick={() => {
              if (!form.name.trim()) { setError('Nome obrigatório.'); return; }
              saveMutation.mutate();
            }} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TeamsPage() {
  const qc = useQueryClient();
  const { data: teams, isLoading } = useQuery({ queryKey: ['teams'], queryFn: getTeams });

  const [modal, setModal] = useState<{ open: boolean; team?: Team }>({ open: false });
  const [form, setForm] = useState({ name: '' });
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: (name: string) =>
      modal.team ? updateTeam(modal.team.id, { name }) : createTeam({ name }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams'] });
      setModal({ open: false });
    },
    onError: () => setError('Erro ao salvar.'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTeam,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teams'] }),
  });

  const emblemMutation = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => uploadEmblem(id, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['teams'] }),
  });

  function openCreate() {
    setForm({ name: '' });
    setError('');
    setModal({ open: true });
  }

  function openEdit(team: Team, e: React.MouseEvent) {
    e.stopPropagation();
    setForm({ name: team.name });
    setError('');
    setModal({ open: true, team });
  }

  return (
    <div>
      <PageHeader title="Times">
        <Button onClick={openCreate}>
          <Plus size={15} /> Novo Time
        </Button>
      </PageHeader>

      {isLoading && <Spinner />}
      {!isLoading && teams?.length === 0 && (
        <EmptyState message="Nenhum time cadastrado ainda." />
      )}

      <div className="flex flex-col gap-3">
        {teams?.map(team => (
          <Card key={team.id}>
            {/* Linha principal do time */}
            <div className="flex items-center gap-4">
              <TeamEmblem path={team.emblemPath} name={team.name} size={44} />

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm" style={{ fontFamily: 'Poppins, sans-serif' }}>
                  {team.name}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {team.emblemPath ? 'Com emblema' : 'Sem emblema'}
                </p>
              </div>

              <div className="flex items-center gap-1">
                {/* Upload emblema */}
                <label htmlFor={`emblem-${team.id}`} className="cursor-pointer">
                  <Button variant="ghost" size="sm" title="Upload emblema" onClick={e => e.preventDefault()}>
                    <Upload size={13} />
                  </Button>
                </label>
                <input
                  id={`emblem-${team.id}`}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) emblemMutation.mutate({ id: team.id, file });
                    e.target.value = '';
                  }}
                />

                <Button variant="ghost" size="sm" onClick={e => openEdit(team, e)}>
                  <Pencil size={13} />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={e => {
                    e.stopPropagation();
                    if (confirm(`Excluir "${team.name}"?`)) deleteMutation.mutate(team.id);
                  }}
                >
                  <Trash2 size={13} />
                </Button>

                {/* Expandir jogadores */}
                <Button
                  variant="ghost"
                  size="sm"
                  title="Gerenciar jogadores"
                  onClick={() => setExpandedId(expandedId === team.id ? null : team.id)}
                >
                  {expandedId === team.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </Button>
              </div>
            </div>

            {/* Seção de jogadores (expandível) */}
            {expandedId === team.id && <PlayersSection team={team} />}
          </Card>
        ))}
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        title={modal.team ? 'Editar Time' : 'Novo Time'}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome"
            placeholder="Ex: Team FaZe"
            value={form.name}
            onChange={e => setForm({ name: e.target.value })}
            error={error}
            onKeyDown={e => e.key === 'Enter' && saveMutation.mutate(form.name)}
            autoFocus
          />
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="ghost" onClick={() => setModal({ open: false })}>Cancelar</Button>
            <Button
              onClick={() => {
                if (!form.name.trim()) { setError('Nome obrigatório.'); return; }
                saveMutation.mutate(form.name);
              }}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
