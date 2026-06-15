'use client';
/*
 * Rota /admin/times — CRUD do cadastro central de times.
 *
 * Esta página é um bom EXEMPLO DO PADRÃO DE CRUD usado em todo o painel:
 * - `load()` busca a lista (GET) e guarda no estado; é chamada no início
 *   (useEffect) e novamente após cada criação/edição/exclusão para atualizar a tela.
 * - Estados controlam os diálogos (modais): `createOpen` (novo), `editTeam`
 *   (qual time está sendo editado) e `confirmTarget` (confirmação de exclusão).
 * - Cada handler (handleCreate/handleEdit/handleDeleteConfirm) chama a `api`,
 *   mostra um toast de sucesso/erro (notifyError) e recarrega a lista.
 * - `usePagination` cuida da paginação no cliente.
 */
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Card } from '@/components/ui/card';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import EmptyState from '@/components/ui/empty-state';
import InfoCallout from '@/components/ui/info-callout';
import TeamForm from '@/components/forms/TeamForm';
import Pagination, { PageSizeSelector } from '@/components/ui/pagination';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';

export default function TimesPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTeam, setEditTeam] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { page, setPage, totalPages, paged: pagedTeams, pageSize, setPageSize } = usePagination(teams, 10);

  async function load() {
    const { data } = await api.get('/teams');
    setTeams(data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(values) {
    setSaving(true);
    try {
      await api.post('/teams', values);
      toast.success('Time criado!');
      setCreateOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao criar time.');
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(values) {
    setSaving(true);
    try {
      await api.put(`/teams/${editTeam.id}`, values);
      toast.success('Time atualizado!');
      setEditTeam(null);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(teamId) {
    setConfirmTarget(teamId);
  }

  async function handleDeleteConfirm() {
    const teamId = confirmTarget;
    setConfirmTarget(null);
    try {
      await api.delete(`/teams/${teamId}`);
      toast.success('Time excluído.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao excluir.');
    }
  }

  return (
    <PageShell>
      <PageHeader
        title="Times"
        subtitle="Cadastro geral de times reutilizáveis nos campeonatos"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Novo Time
          </Button>
        }
      />

      <InfoCallout variant="info" title="Cadastro central de times">
        Os times criados aqui ficam disponíveis para serem adicionados a qualquer campeonato. Você não precisa recriá-los a cada competição.
      </InfoCallout>

      {loading ? null : teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum time cadastrado"
          description="Crie os times que participarão dos seus campeonatos."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Criar primeiro time
            </Button>
          }
        />
      ) : (
        <>
        <div className="flex items-center justify-between">
          <PageSizeSelector pageSize={pageSize} onPageSizeChange={setPageSize} />
          <span className="text-xs text-muted-foreground">{teams.length} no total</span>
        </div>
        <Card className="overflow-hidden">
          {pagedTeams.map((team) => (
            <div key={team.id} className="flex items-center gap-3 border-b border-border/30 px-4 py-3 last:border-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-bold text-primary">
                {team.logoUrl ? (
                  <img src={team.logoUrl} alt={team.name} className="h-full w-full object-cover" />
                ) : (
                  team.name?.charAt(0)
                )}
              </div>
              <span className="flex-1 text-sm font-medium">{team.name}</span>
              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" size="icon" onClick={() => setEditTeam(team)} aria-label="Editar time" />}>
                  <Pencil className="h-3.5 w-3.5" />
                </TooltipTrigger>
                <TooltipContent>Editar time</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(team.id)} aria-label="Excluir time" />}>
                  <Trash2 className="h-3.5 w-3.5" />
                </TooltipTrigger>
                <TooltipContent>Excluir time</TooltipContent>
              </Tooltip>
            </div>
          ))}
        </Card>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(o) => !o && setConfirmTarget(null)}
        title="Excluir time"
        description="Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo Time</DialogTitle></DialogHeader>
          <TeamForm onSubmit={handleCreate} loading={saving} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editTeam} onOpenChange={(o) => !o && setEditTeam(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar Time</DialogTitle></DialogHeader>
          {editTeam && (
            <TeamForm
              defaultValues={{ name: editTeam.name, logoUrl: editTeam.logoUrl }}
              onSubmit={handleEdit}
              loading={saving}
            />
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
