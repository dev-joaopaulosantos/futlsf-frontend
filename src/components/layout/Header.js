'use client';

import Link from 'next/link';
import { Trophy, LogIn, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import ThemeToggle from '@/components/ui/theme-toggle';
import useAuthStore from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

/**
 * Header — cabeçalho do site público.
 *
 * Mostra links diferentes conforme o login: se há `user` no store, exibe
 * "Painel" e "Sair"; senão, "Criar conta" e "Entrar". Tem versão desktop e um
 * menu sanfona (hamburguer) no celular, controlado pelo estado `menuOpen`. O
 * logout pede confirmação via ConfirmDialog antes de chamar o hook `useLogout`.
 */
export default function Header() {
  const { user } = useAuthStore();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className="sticky top-0 z-50 border-b border-border/50 bg-background"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/20">
            <Trophy className="h-5 w-5 text-primary" />
          </span>
          <span>Fut Lagoense</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-2 md:flex">
          <Link
            href="/"
            className="px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Campeonatos
          </Link>
          {user ? (
            <>
              <Button variant="ghost" size="sm" render={<Link href="/admin" />}>
                <LayoutDashboard className="h-4 w-4" />
                Painel
              </Button>
              <Button variant="outline" size="sm" onClick={() => setLogoutOpen(true)}>
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" render={<Link href="/registro" />}>
                Criar conta
              </Button>
              <Button size="sm" render={<Link href="/login" />}>
                <LogIn className="h-4 w-4" />
                Entrar
              </Button>
            </>
          )}
          <ThemeToggle />
        </nav>

        {/* Mobile actions */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="animate-in slide-in-from-top-2 fade-in duration-150 flex flex-col gap-1 border-t border-border/50 bg-card px-4 py-3 md:hidden">
          <Link href="/" className="rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={() => setMenuOpen(false)}>
            Campeonatos
          </Link>
          {user ? (
            <>
              <Link href="/admin" className="rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={() => setMenuOpen(false)}>
                Painel Admin
              </Link>
              <button
                className="rounded-lg px-2 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
                onClick={() => { setMenuOpen(false); setLogoutOpen(true); }}
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/registro" className="rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={() => setMenuOpen(false)}>
                Criar conta
              </Link>
              <Link href="/login" className="rounded-lg px-2 py-2 text-sm hover:bg-muted" onClick={() => setMenuOpen(false)}>
                Entrar
              </Link>
            </>
          )}
        </div>
      )}
      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Sair do sistema"
        description="Tem certeza que deseja encerrar sua sessão?"
        confirmLabel="Sair"
        variant="default"
        onConfirm={() => { setLogoutOpen(false); logout(); }}
      />
    </header>
  );
}
