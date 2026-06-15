'use client';
/*
 * layout.js (admin) — molde da área administrativa + GUARDA DE ROTA.
 *
 * 'use client' no topo: marca este como CLIENT COMPONENT, ou seja, roda no
 * navegador. Precisamos disso porque usamos estado (useState), efeitos
 * (useEffect) e o store de autenticação — coisas que só existem no cliente.
 *
 * Como protege a área: este layout envolve TODAS as páginas em /admin/*. Se o
 * usuário não estiver autenticado, ele é redirecionado para /login. É uma
 * proteção de conveniência (UX); a segurança de verdade está no backend, que
 * valida o token em cada requisição.
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, Trophy } from 'lucide-react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import useAuthStore from '@/store/authStore';

export default function AdminLayout({ children }) {
  const { accessToken, authLoading } = useAuthStore();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false); // menu lateral no celular

  // Quando a verificação inicial termina (authLoading=false) e não há token,
  // manda para o login. `replace` troca a entrada no histórico (o usuário não
  // "volta" para a página protegida com o botão voltar).
  useEffect(() => {
    if (!authLoading && !accessToken) {
      router.replace('/login');
    }
  }, [authLoading, accessToken, router]);

  // Enquanto verifica a sessão, ou se não há token (já indo para o login), não
  // renderiza nada — evita "piscar" o conteúdo protegido por um instante.
  if (authLoading) return null;
  if (!accessToken) return null;

  return (
    <div className="flex min-h-screen">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15">
              <Trophy className="h-4 w-4 text-primary" />
            </span>
            Fut Lagoense
          </span>
        </div>

        <main className="flex-1 overflow-y-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
