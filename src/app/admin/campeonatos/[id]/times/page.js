'use client';
/*
 * Rota /admin/campeonatos/[id]/times — inscreve/remove times do campeonato e os
 * aloca em grupos. Rota dinâmica ([id] via useParams). Carrega, em paralelo, os
 * times do campeonato, todos os times disponíveis e os grupos.
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Plus, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import InfoCallout from '@/components/ui/info-callout';
import EmptyState from '@/components/ui/empty-state';
import Field from '@/components/ui/field';
import TeamForm from '@/components/forms/TeamForm';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { HINTS } from '@/lib/hints';
import useAuthStore from '@/store/authStore';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

export default function TournamentTimesPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [teams, setTeams] = useState([]);
  const [allTeams, setAllTeams] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [newTeamOpen, setNewTeamOpen] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [saving, setSaving] = useState(false);

  const canManageTournaments = hasPermission(user, PERMISSIONS.MANAGE_TOURNAMENTS);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);

  async function load() {
    const [tRes, allRes, pRes, tournamentRes] = await Promise.all([
      api.get(`/tournaments/${id}/teams`),
      api.get('/teams'),
      api.get(`/phases?tournamentId=${id}`),
      api.get(`/tournaments/${id}`),
    ]);
    const tournamentTeams = tRes.data.data ?? [];
    setTeams(tournamentTeams);

    const phaseIds = (pRes.data.data ?? []).filter((p) => p.type === 'LEAGUE').map((p) => p.id);
    if (phaseIds.length > 0) {
      const gRes = await api.get(`/groups?phaseId=${phaseIds[0]}`);
      setGroups(gRes.data.data ?? []);
    }

    // Quando admin gerencia campeonato de outro organizador, busca os times daquele organizador
    const tournamentOwnerId = tournamentRes.data.data?.userId;
    let availableTeams = allRes.data.data ?? [];
    if (canManageTournaments && tournamentOwnerId && tournamentOwnerId !== user?.id) {
      const ownerTeamsRes = await api.get(`/teams?ownerId=${tournamentOwnerId}`);
      availableTeams = ownerTeamsRes.data.data ?? [];
    }

    const alreadyIds = new Set(tournamentTeams.map((t) => t.id));
    setAllTeams(availableTeams.filter((t) => !alreadyIds.has(t.id)));
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function handleAdd() {
    if (!selectedTeamId) return;
    setSaving(true);
    try {
      await api.post(`/tournaments/${id}/teams`, { teamId: parseInt(selectedTeamId) });
      toast.success('Time adicionado!');
      setAddOpen(false);
      setSelectedTeamId('');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao adicionar time.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(teamId) {
    setConfirmRemoveId(teamId);
  }

  async function handleRemoveConfirm() {
    const teamId = confirmRemoveId;
    setConfirmRemoveId(null);
    try {
      await api.delete(`/tournaments/${id}/teams/${teamId}`);
      toast.success('Time removido.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao remover.');
    }
  }

  async function handleAssignGroup(teamId, groupId) {
    try {
      await api.put(`/tournaments/${id}/teams/${teamId}/group`, {
        groupId: groupId === 'null' ? null : parseInt(groupId),
      });
      toast.success('Grupo atualizado!');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar grupo.');
    }
  }

  async function handleCreateTeam(values) {
    setSaving(true);
    try {
      const { data } = await api.post('/teams', values);
      await api.post(`/tournaments/${id}/teams`, { teamId: data.data.id });
      toast.success('Time criado e adicionado!');
      setNewTeamOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao criar time.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell>
      <PageHeader
        title="Times do Campeonato"
        subtitle="Passo 2 de 4 — adicione os participantes"
        backHref={`/admin/campeonatos/${id}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setNewTeamOpen(true)}>
              <Plus className="h-4 w-4" /> Criar novo time
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Adicionar time
            </Button>
          </>
        }
      />

      <InfoCallout variant="tip" title="Sobre os times">
        {HINTS.times}
      </InfoCallout>

      {loading ? null : teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum time adicionado ainda"
          description="Adicione um time já existente ou crie um novo para começar."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Adicionar time
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          {teams.map((team) => (
            <div key={team.id} className="flex items-center gap-3 border-b border-border/30 px-4 py-3 last:border-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {team.name?.charAt(0)}
              </div>
              <span className="flex-1 text-sm font-medium">{team.name}</span>

              {groups.length > 0 && (
                <Select items={[{ value: 'null', label: 'Sem grupo' }, ...groups.map((g) => ({ value: g.id.toString(), label: g.name }))]} value={team.groupId ? String(team.groupId) : 'null'} onValueChange={(v) => handleAssignGroup(team.id, v)}>
                  <SelectTrigger className="h-9 w-36 text-xs">
                    <SelectValue placeholder="Sem grupo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="null">Sem grupo</SelectItem>
                    {groups.map((g) => (
                      <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleRemove(team.id)} aria-label="Remover time do campeonato" />}>
                  <Trash2 className="h-4 w-4" />
                </TooltipTrigger>
                <TooltipContent>Remover time do campeonato</TooltipContent>
              </Tooltip>
            </div>
          ))}
        </Card>
      )}

      <ConfirmDialog
        open={confirmRemoveId !== null}
        onOpenChange={(o) => !o && setConfirmRemoveId(null)}
        title="Remover time"
        description="O time será removido da lista de participantes deste campeonato."
        confirmLabel="Remover"
        onConfirm={handleRemoveConfirm}
      />

      {/* Modal: adicionar time existente */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Adicionar Time</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Field label="Selecionar time" hint="Escolha um time já cadastrado no sistema.">
              <Select
                items={allTeams.map((t) => ({ value: t.id.toString(), label: t.name }))}
                value={selectedTeamId}
                onValueChange={setSelectedTeamId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Escolha um time..." />
                </SelectTrigger>
                <SelectContent>
                  {allTeams.map((t) => (
                    <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Button onClick={handleAdd} size="lg" disabled={saving || !selectedTeamId} className="w-full">
              {saving ? 'Adicionando...' : 'Adicionar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: criar novo time */}
      <Dialog open={newTeamOpen} onOpenChange={setNewTeamOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Criar Novo Time</DialogTitle></DialogHeader>
          <TeamForm onSubmit={handleCreateTeam} loading={saving} />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
