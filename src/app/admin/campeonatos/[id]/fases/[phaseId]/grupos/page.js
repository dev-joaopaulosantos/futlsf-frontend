'use client';
/*
 * Rota /admin/campeonatos/[id]/fases/[phaseId]/grupos — gerencia os grupos de
 * uma fase LEAGUE. DUAS partes dinâmicas na URL ([id] e [phaseId]), lidas com
 * useParams. Cada grupo leva à sua página de partidas/classificação.
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Trash2, LayoutGrid, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import InfoCallout from '@/components/ui/info-callout';
import EmptyState from '@/components/ui/empty-state';
import GroupForm from '@/components/forms/GroupForm';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { HINTS } from '@/lib/hints';

export default function GruposPage() {
  const { id, phaseId } = useParams();
  const [groups, setGroups] = useState([]);
  const [tournamentTeams, setTournamentTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmRemoveTeam, setConfirmRemoveTeam] = useState(null);

  async function load() {
    const [gRes, tRes] = await Promise.all([
      api.get(`/groups?phaseId=${phaseId}`),
      api.get(`/tournaments/${id}/teams`),
    ]);
    setGroups(gRes.data.data ?? []);
    setTournamentTeams(tRes.data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [phaseId]);

  async function handleCreate(values) {
    setSaving(true);
    try {
      await api.post('/groups', { ...values, phaseId: parseInt(phaseId) });
      toast.success('Grupo criado!');
      setCreateOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao criar grupo.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAssignGroup(teamId, groupId) {
    try {
      await api.put(`/tournaments/${id}/teams/${teamId}/group`, { groupId: groupId ?? null });
      toast.success(groupId ? 'Time adicionado ao grupo!' : 'Time removido do grupo.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar grupo.');
    }
  }

  async function handleDelete(groupId) {
    setConfirmTarget(groupId);
  }

  async function handleDeleteConfirm() {
    const groupId = confirmTarget;
    setConfirmTarget(null);
    try {
      await api.delete(`/groups/${groupId}`);
      toast.success('Grupo excluído.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao excluir.');
    }
  }

  function handleRemoveTeamConfirm() {
    const teamId = confirmRemoveTeam;
    setConfirmRemoveTeam(null);
    handleAssignGroup(teamId, null);
  }

  return (
    <PageShell>
      <PageHeader
        title="Grupos da Fase"
        subtitle="Divida os times em chaves para a classificação"
        backHref={`/admin/campeonatos/${id}/fases`}
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Novo Grupo
          </Button>
        }
      />

      <InfoCallout variant="tip" title="Sobre os grupos">
        {HINTS.grupos}
      </InfoCallout>

      {loading ? null : groups.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Nenhum grupo criado ainda"
          description="Crie grupos (chaves) para distribuir os times e gerar as classificações."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Criar primeiro grupo
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {groups.map((group) => (
            <Card key={group.id}>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{group.name}</h3>
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(group.id)} aria-label="Excluir grupo" />}>
                      <Trash2 className="h-4 w-4" />
                    </TooltipTrigger>
                    <TooltipContent>Excluir grupo</TooltipContent>
                  </Tooltip>
                </div>

                <ul className="space-y-1.5">
                  {group.members?.length > 0 ? (
                    group.members.map((m) => (
                      <li key={m.teamId} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                          {m.team?.name?.charAt(0)}
                        </span>
                        <span className="flex-1">{m.team?.name}</span>
                        <Tooltip>
                          <TooltipTrigger render={<button onClick={() => setConfirmRemoveTeam(m.team?.id ?? m.teamId)} className="flex h-8 w-8 items-center justify-center text-muted-foreground/50 transition-colors hover:text-destructive" aria-label="Remover do grupo" />}>
                            <X className="h-3.5 w-3.5" />
                          </TooltipTrigger>
                          <TooltipContent>Remover do grupo</TooltipContent>
                        </Tooltip>
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-muted-foreground">Nenhum time alocado</li>
                  )}
                </ul>

                {(() => {
                  const available = tournamentTeams.filter((t) => t.groupId === null);
                  if (available.length === 0) return null;
                  const items = available.map((t) => ({ value: t.id.toString(), label: t.name }));
                  return (
                    <Select
                      items={items}
                      value=""
                      onValueChange={(v) => {
                        const tid = Number(v);
                        if (tid) handleAssignGroup(tid, group.id);
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Adicionar time ao grupo..." />
                      </SelectTrigger>
                      <SelectContent>
                        {available.map((t) => (
                          <SelectItem key={t.id} value={t.id.toString()}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                })()}

                <Button variant="outline" size="sm" className="w-full" render={<Link href={`/admin/campeonatos/${id}/fases/${phaseId}/grupos/${group.id}`} />}>
                  Gerenciar Partidas →
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(o) => !o && setConfirmTarget(null)}
        title="Excluir grupo"
        description="Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmDialog
        open={confirmRemoveTeam !== null}
        onOpenChange={(o) => !o && setConfirmRemoveTeam(null)}
        title="Remover time do grupo"
        description="O time voltará para a lista de não alocados e poderá ser adicionado a outro grupo."
        confirmLabel="Remover"
        variant="destructive"
        onConfirm={handleRemoveTeamConfirm}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo Grupo</DialogTitle></DialogHeader>
          <GroupForm onSubmit={handleCreate} loading={saving} />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
