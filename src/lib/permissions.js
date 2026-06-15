// Catálogo de permissões (espelha backend/src/constants/permissions.js) com labels PT.
export const PERMISSIONS = {
  MANAGE_ORGANIZERS: 'manage_organizers',
  MANAGE_TOURNAMENTS: 'manage_tournaments',
  MANAGE_ADMINS: 'manage_admins',
  VIEW_ALL: 'view_all',
};

export const PERMISSION_OPTIONS = [
  { value: 'manage_organizers', label: 'Gerenciar organizadores', hint: 'Editar, desativar e excluir contas de organizadores.' },
  { value: 'manage_tournaments', label: 'Gerenciar campeonatos', hint: 'Editar e excluir campeonatos de qualquer organizador.' },
  { value: 'manage_admins', label: 'Gerenciar admins', hint: 'Criar outros admins e definir suas permissões.' },
  { value: 'view_all', label: 'Visualizar tudo', hint: 'Acesso de leitura a todas as contas e campeonatos.' },
];

export function permissionLabel(value) {
  return PERMISSION_OPTIONS.find((p) => p.value === value)?.label ?? value;
}

// Verifica se o usuário logado tem determinada permissão (super-admin sempre pode).
export function hasPermission(user, perm) {
  if (!user || user.role !== 'admin') return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(perm);
}

// True se o usuário pode acessar a área de gestão de usuários/admins.
export function canAccessUsers(user) {
  return (
    hasPermission(user, PERMISSIONS.VIEW_ALL) ||
    hasPermission(user, PERMISSIONS.MANAGE_ORGANIZERS) ||
    hasPermission(user, PERMISSIONS.MANAGE_ADMINS)
  );
}
