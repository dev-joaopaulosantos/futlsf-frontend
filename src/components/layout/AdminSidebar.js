'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, Users, LayoutDashboard, LogOut, Shield, UserCog, ShieldCheck, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import useAuthStore from '@/store/authStore';
import { canAccessUsers } from '@/lib/permissions';
import { useLogout } from '@/hooks/useAuth';
import ThemeToggle from '@/components/ui/theme-toggle';

// Itens do menu lateral. `requiresUsersAccess` marca itens visíveis só para quem
// pode gerenciar usuários; `exact` indica que o link só fica "ativo" na URL
// idêntica (sem isso, /admin acenderia em qualquer rota que começa com /admin).
const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/campeonatos', label: 'Campeonatos', icon: Trophy },
  { href: '/admin/times', label: 'Times', icon: Users },
  { href: '/admin/usuarios', label: 'Usuários', icon: ShieldCheck, requiresUsersAccess: true },
  { href: '/admin/perfil', label: 'Perfil', icon: UserCog },
];

/**
 * AdminSidebar — menu lateral da área administrativa.
 *
 * Filtra os itens conforme a permissão do usuário e destaca o item da página
 * atual (`isActive`, comparando com `usePathname` — o caminho da URL atual). No
 * celular, abre/fecha como gaveta (controlado pelas props `open`/`onClose`).
 *
 * @param {{ open?: boolean, onClose?: () => void }} props - estado/fechamento no mobile.
 */
export default function AdminSidebar({ open = false, onClose }) {
  const pathname = usePathname();
  const logout = useLogout();
  const { user } = useAuthStore();
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  const visibleItems = navItems.filter(
    (item) => !item.requiresUsersAccess || canAccessUsers(user),
  );

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <aside
      style={{ viewTransitionName: 'admin-sidebar' }}
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200',
        'md:sticky md:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      )}
    >
      <div className="border-b border-sidebar-border px-4 py-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight" onClick={onClose}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/20">
              <Trophy className="h-5 w-5 text-primary" />
            </span>
            <span>Fut Lagoense</span>
          </Link>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground md:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5" />
          <span>{user?.name ?? 'Organizador'}</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {visibleItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
              isActive(item)
                ? 'bg-primary/15 font-semibold text-primary'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="space-y-1 border-t border-sidebar-border px-3 py-4">
        <ThemeToggle variant="sidebar" />
        {confirmingLogout ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 space-y-2">
            <p className="text-xs text-muted-foreground">Deseja encerrar sua sessão?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmingLogout(false)}
                className="flex flex-1 items-center justify-center gap-1 rounded-md border border-border px-2 py-1 text-xs transition-colors hover:bg-muted"
              >
                <X className="h-3 w-3" /> Cancelar
              </button>
              <button
                onClick={logout}
                className="flex flex-1 items-center justify-center gap-1 rounded-md bg-destructive px-2 py-1 text-xs text-destructive-foreground transition-colors hover:bg-destructive/90"
              >
                <Check className="h-3 w-3" /> Sair
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setConfirmingLogout(true)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        )}
      </div>
    </aside>
  );
}
