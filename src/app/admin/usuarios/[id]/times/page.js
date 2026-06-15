'use client';
/*
 * Rota /admin/usuarios/[id]/times — admin visualiza/edita os times de um
 * organizador específico. Rota dinâmica ([id] = id do organizador, via
 * useParams). Tem guarda de acesso: quem não pode gerenciar usuários é
 * redirecionado para o dashboard.
 */
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Pencil, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import EmptyState from '@/components/ui/empty-state';
import TeamForm from '@/components/forms/TeamForm';
import useAuthStore from '@/store/authStore';
import { PERMISSIONS, hasPermission, canAccessUsers } from '@/lib/permissions';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import api from '@/lib/api';

export default function OrganizerTimesPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuthStore();

  const [organizer, setOrganizer] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editTeam, setEditTeam] = useState(null);
  const [saving, setSaving] = useState(false);

  const canEdit = hasPermission(currentUser, PERMISSIONS.MANAGE_TOURNAMENTS);
  const [confirmTeam, setConfirmTeam] = useState(null);

  useEffect(() => {
    if (currentUser && !canAccessUsers(currentUser)) {
      router.replace('/admin');
    }
  }, [currentUser, router]);

  async function load() {
    setLoading(true);
    try {
      const [userRes, teamsRes] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/teams?ownerId=${id}`),
      ]);
      setOrganizer(userRes.data.data);
      setTeams(teamsRes.data.data ?? []);
    } catch (err) {
      notifyError(err, 'Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleEdit(values) {
    setSaving(true);
    try {
      await api.put(`/teams/${editTeam.id}`, values);
      toast.success('Time atualizado!');
      setEditTeam(null);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar time.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(team) {
    setConfirmTeam(team);
  }

  async function handleDeleteConfirm() {
    const team = confirmTeam;
    setConfirmTeam(null);
    try {
      await api.delete(`/teams/${team.id}`);
      toast.success('Time excluído.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao excluir time.');
    }
  }

  return (
    <PageShell size="lg">
      <PageHeader
        title={organizer ? `Times de ${organizer.name}` : 'Times do organizador'}
        subtitle={organizer?.email}
        backHref="/admin/usuarios"
      />

      {loading ? null : teams.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum time cadastrado por este organizador" />
      ) : (
        <Card className="overflow-hidden">
          {teams.map((team) => (
            <div key={team.id} className="flex items-center gap-3 border-b border-border/30 px-4 py-3 last:border-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10">
                {team.logoUrl ? (
                  <img src={team.logoUrl} alt={team.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs font-bold text-primary">{team.name?.charAt(0)}</span>
                )}
              </div>
              <span className="flex-1 text-sm font-medium">{team.name}</span>
              {canEdit && (
                <>
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" onClick={() => setEditTeam(team)} aria-label="Editar time" />}>
                      <Pencil className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Editar time</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(team)} aria-label="Excluir time" />}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Excluir time</TooltipContent>
                  </Tooltip>
                </>
              )}
            </div>
          ))}
        </Card>
      )}

      <ConfirmDialog
        open={confirmTeam !== null}
        onOpenChange={(o) => !o && setConfirmTeam(null)}
        title="Excluir time"
        description="Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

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
