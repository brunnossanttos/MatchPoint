import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ChevronRight } from 'lucide-react';
import {
  getChampionships, createChampionship, updateChampionship, deleteChampionship,
} from '../api/championships';
import type { Championship } from '../types';
import { FORMAT_LABELS, STATUS_LABELS, STATUS_COLORS } from '../types';
import {
  Button, Input, Select, Modal, Card, PageHeader, Spinner, EmptyState, Badge,
} from '../components/ui';

const FORMAT_OPTIONS = [
  { value: 0, label: 'BR Quads (37 times)' },
  { value: 1, label: 'BR Trios (50 times)' },
  { value: 2, label: 'Resurgence Trios (15 times)' },
];

const STATUS_OPTIONS = [
  { value: 0, label: 'Aberto' },
  { value: 1, label: 'Em andamento' },
  { value: 2, label: 'Finalizado' },
];

interface FormState {
  name: string;
  format: number;
  startDate: string;
  matchPointThreshold: string;
  status: number;
}

const defaultForm = (): FormState => ({
  name: '',
  format: 0,
  startDate: '',
  matchPointThreshold: '50',
  status: 0,
});

export default function ChampionshipsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: championships, isLoading } = useQuery({
    queryKey: ['championships'],
    queryFn: getChampionships,
  });

  const [modal, setModal] = useState<{ open: boolean; champ?: Championship }>({ open: false });
  const [form, setForm] = useState<FormState>(defaultForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const saveMutation = useMutation({
    mutationFn: (f: FormState) => {
      const payload = {
        name: f.name,
        format: f.format,
        startDate: f.startDate || null,
        matchPointThreshold: Number(f.matchPointThreshold),
        status: f.status,
      };
      return modal.champ
        ? updateChampionship(modal.champ.id, payload)
        : createChampionship(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['championships'] });
      setModal({ open: false });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteChampionship,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['championships'] }),
  });

  function openCreate() {
    setForm(defaultForm());
    setErrors({});
    setModal({ open: true });
  }

  function openEdit(champ: Championship, e: React.MouseEvent) {
    e.stopPropagation();
    setForm({
      name: champ.name,
      format: champ.format,
      startDate: champ.startDate ?? '',
      matchPointThreshold: String(champ.matchPointThreshold),
      status: champ.status,
    });
    setErrors({});
    setModal({ open: true, champ });
  }

  function validate() {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = 'Obrigatório';
    if (!form.matchPointThreshold || Number(form.matchPointThreshold) < 1)
      e.matchPointThreshold = 'Mínimo 1';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    saveMutation.mutate(form);
  }

  function set(k: keyof FormState, v: string | number) {
    setForm(prev => ({ ...prev, [k]: v }));
  }

  return (
    <div>
      <PageHeader title="Campeonatos">
        <Button onClick={openCreate}>
          <Plus size={15} /> Novo Campeonato
        </Button>
      </PageHeader>

      {isLoading && <Spinner />}
      {!isLoading && championships?.length === 0 && (
        <EmptyState message="Nenhum campeonato cadastrado ainda." />
      )}

      <div className="flex flex-col gap-3">
        {championships?.map(champ => (
          <Card
            key={champ.id}
            className="flex items-center gap-4 cursor-pointer hover:border-white/15 transition-colors"
            onClick={() => navigate(`/championships/${champ.id}`)}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="font-semibold text-sm"
                  style={{ fontFamily: 'Poppins, sans-serif' }}
                >
                  {champ.name}
                </span>
                <Badge
                  className={`${STATUS_COLORS[champ.status]} bg-white/5`}
                >
                  {STATUS_LABELS[champ.status]}
                </Badge>
              </div>
              <p className="text-xs text-gray-500">
                {FORMAT_LABELS[champ.format]} · {champ.teamCount} times · {champ.matchCount} jogos
                {champ.startDate && ` · ${new Date(champ.startDate).toLocaleDateString('pt-BR')}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link to={`/championships/${champ.id}`} onClick={e => e.stopPropagation()}>
                <Button variant="ghost" size="sm" title="Abrir campeonato">
                  <ChevronRight size={15} />
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={e => openEdit(champ, e)}>
                <Pencil size={13} />
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={e => {
                  e.stopPropagation();
                  if (confirm(`Excluir "${champ.name}"?`)) deleteMutation.mutate(champ.id);
                }}
              >
                <Trash2 size={13} />
              </Button>
              <ChevronRight size={16} className="text-gray-600" />
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        title={modal.champ ? 'Editar Campeonato' : 'Novo Campeonato'}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome"
            placeholder="Ex: Liga Warzone #1"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            error={errors.name}
            autoFocus
          />
          <Select
            label="Formato"
            options={FORMAT_OPTIONS}
            value={form.format}
            onChange={v => set('format', Number(v))}
          />
          <Input
            label="Data de início (opcional)"
            type="date"
            value={form.startDate}
            onChange={e => set('startDate', e.target.value)}
          />
          <Input
            label="Match Point (pontuação mínima)"
            type="number"
            min={1}
            value={form.matchPointThreshold}
            onChange={e => set('matchPointThreshold', e.target.value)}
            error={errors.matchPointThreshold}
          />
          {modal.champ && (
            <Select
              label="Status"
              options={STATUS_OPTIONS}
              value={form.status}
              onChange={v => set('status', Number(v))}
            />
          )}
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="ghost" onClick={() => setModal({ open: false })}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
