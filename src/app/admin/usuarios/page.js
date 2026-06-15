'use client';
/*
 * Rota /admin/usuarios — gestão de organizadores e administradores.
 *
 * Página rica em PERMISSÕES: o que aparece (botões de editar, ativar/desativar,
 * excluir, ver times, criar) depende das permissões do usuário logado, checadas
 * com `hasPermission`/`canAccessUsers`. Há também uma guarda no início que
 * manda quem não tem acesso de volta ao dashboard. Segue o mesmo padrão de CRUD
 * da página de times (load + diálogos + handlers + toasts).
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Pencil, Trash2, ShieldCheck, Ban, CheckCircle2, Crown, Users } from 'lucide-react';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import EmptyState from '@/components/ui/empty-state';
import UserForm from '@/components/forms/UserForm';
import useAuthStore from '@/store/authStore';
import { PERMISSIONS, hasPermission, canAccessUsers, permissionLabel } from '@/lib/permissions';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Pagination, { PageSizeSelector } from '@/components/ui/pagination';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/api';

export default function UsuariosPage() {
  const router = useRouter();
  const { user: currentUser } = useAuthStore();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const canManageOrganizers = hasPermission(currentUser, PERMISSIONS.MANAGE_ORGANIZERS);
  const canManageAdmins = hasPermission(currentUser, PERMISSIONS.MANAGE_ADMINS);
  const canViewTeams = hasPermission(currentUser, PERMISSIONS.VIEW_ALL)
    || hasPermission(currentUser, PERMISSIONS.MANAGE_TOURNAMENTS);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { page, setPage, totalPages, paged: pagedUsers, pageSize, setPageSize } = usePagination(users, 10);

  // Guard: sem acesso à área, volta para o dashboard
  useEffect(() => {
    if (currentUser && !canAccessUsers(currentUser)) {
      router.replace('/admin');
    }
  }, [currentUser, router]);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/users');
      setUsers(data.data ?? []);
    } catch (err) {
      notifyError(err, 'Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Se o alvo é admin, exige manage_admins; se é organizador, manage_organizers
  function canEditTarget(target) {
    if (target.isSuperAdmin) return false;
    return target.role === 'admin' ? canManageAdmins : canManageOrganizers;
  }

  async function handleCreate(values) {
    setSaving(true);
    try {
      await api.post('/users', values);
      toast.success('Usuário criado!');
      setCreateOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao criar usuário.');
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(values) {
    setSaving(true);
    try {
      await api.put(`/users/${editUser.id}`, values);
      toast.success('Usuário atualizado!');
      setEditUser(null);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar usuário.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(target) {
    try {
      await api.put(`/users/${target.id}`, { isActive: !target.isActive });
      toast.success(target.isActive ? 'Conta desativada.' : 'Conta reativada.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao alterar status.');
    }
  }

  async function handleDelete(target) {
    setDeleteTarget(target);
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await api.delete(`/users/${target.id}`);
      toast.success('Conta excluída.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao excluir conta.');
    }
  }

  return (
    <PageShell size="lg">
      <PageHeader
        title="Usuários"
        subtitle="Gerencie organizadores e administradores do sistema."
        actions={
          canManageAdmins && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Novo usuário
            </Button>
          )
        }
      />

      {loading ? null : users.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Nenhum usuário encontrado" />
      ) : (
        <>
        <div className="flex items-center justify-between">
          <PageSizeSelector pageSize={pageSize} onPageSizeChange={setPageSize} />
          <span className="text-xs text-muted-foreground">{users.length} no total</span>
        </div>
        <Card className="overflow-hidden">
          {pagedUsers.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center gap-3 border-b border-border/30 px-4 py-3 last:border-0">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">{u.name}</span>
                  {u.isSuperAdmin ? (
                    <Badge variant="default" className="gap-1"><Crown className="h-3 w-3" /> Proprietário</Badge>
                  ) : u.role === 'admin' ? (
                    <Badge variant="secondary">Admin</Badge>
                  ) : (
                    <Badge variant="outline">Organizador</Badge>
                  )}
                  {!u.isActive && <Badge variant="destructive">Inativo</Badge>}
                </div>
                <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                {u.role === 'admin' && !u.isSuperAdmin && (u.permissions?.length ?? 0) > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {u.permissions.map((p) => (
                      <Badge key={p} variant="outline" className="text-[10px]">{permissionLabel(p)}</Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {canViewTeams && u.role === 'user' && (
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Ver times" render={<Link href={`/admin/usuarios/${u.id}/times`} />} />}>
                      <Users className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Ver times do organizador</TooltipContent>
                  </Tooltip>
                )}
                {canEditTarget(u) && (
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" onClick={() => setEditUser(u)} aria-label="Editar usuário" />}>
                      <Pencil className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Editar usuário</TooltipContent>
                  </Tooltip>
                )}
                {canManageOrganizers && !u.isSuperAdmin && u.id !== currentUser?.id && (
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" onClick={() => handleToggleActive(u)} aria-label={u.isActive ? 'Desativar' : 'Reativar'} />}>
                      {u.isActive ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                    </TooltipTrigger>
                    <TooltipContent>{u.isActive ? 'Desativar' : 'Reativar'}</TooltipContent>
                  </Tooltip>
                )}
                {canManageOrganizers && !u.isSuperAdmin && u.id !== currentUser?.id && (
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(u)} aria-label="Excluir conta" />}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Excluir conta</TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
          ))}
        </Card>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Excluir conta de ${deleteTarget?.name}`}
        description="Os campeonatos e todos os dados deste organizador serão apagados permanentemente."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

      {/* Criar */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo usuário</DialogTitle></DialogHeader>
          <UserForm onSubmit={handleCreate} loading={saving} allowAdminFields={canManageAdmins} />
        </DialogContent>
      </Dialog>

      {/* Editar */}
      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar usuário</DialogTitle></DialogHeader>
          {editUser && (
            <UserForm
              isEdit
              allowAdminFields={canManageAdmins}
              defaultValues={{
                name: editUser.name,
                email: editUser.email,
                role: editUser.role,
                permissions: editUser.permissions ?? [],
              }}
              onSubmit={handleEdit}
              loading={saving}
            />
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
