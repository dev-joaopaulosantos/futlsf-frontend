'use client';
/*
 * Rota /admin — painel inicial (dashboard) do organizador. Client Component.
 * Carrega os campeonatos via `api` (autenticado). Admins com MANAGE_TOURNAMENTS
 * veem os de todos (separados em "meus" e "de outros"); os demais veem só os seus.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import EmptyState from '@/components/ui/empty-state';
import TournamentCard from '@/components/tournament/TournamentCard';
import api from '@/lib/api';
import useAuthStore from '@/store/authStore';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';

/** Sub-componente: grade responsiva de cards de campeonato. */
function TournamentGrid({ tournaments, showOrganizer }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tournaments.map((t) => (
        <TournamentCard
          key={t.id}
          tournament={t}
          href={`/admin/campeonatos/${t.id}`}
          organizerName={showOrganizer ? t.organizer?.name : undefined}
        />
      ))}
    </div>
  );
}

/** Sub-componente: separa os campeonatos em "meus" e "de outros organizadores". */
function TournamentSections({ tournaments, userId }) {
  const mine = tournaments.filter((t) => t.userId === userId);
  const others = tournaments.filter((t) => t.userId !== userId);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Meus campeonatos
        </h2>
        {mine.length === 0 ? (
          <p className="text-sm text-muted-foreground">Você ainda não criou campeonatos.</p>
        ) : (
          <TournamentGrid tournaments={mine} showOrganizer={false} />
        )}
      </section>

      {others.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Campeonatos de outros organizadores
          </h2>
          <TournamentGrid tournaments={others} showOrganizer />
        </section>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  const canSeeAll = hasPermission(user, PERMISSIONS.MANAGE_TOURNAMENTS);

  // Busca os campeonatos quando o componente monta (e se o usuário mudar).
  // O `.finally` garante encerrar o "loading" mesmo se a requisição falhar.
  useEffect(() => {
    api.get('/tournaments')
      .then(({ data }) => {
        const all = data.data ?? [];
        const visible = canSeeAll ? all : all.filter((t) => t.userId === user?.id);
        setTournaments(visible.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PageShell size="lg">
      <PageHeader
        title={canSeeAll ? 'Todos os Campeonatos' : 'Meus Campeonatos'}
        subtitle={canSeeAll ? 'Campeonatos de todos os organizadores' : 'Gerencie seus campeonatos e resultados'}
        actions={
          <Button render={<Link href="/admin/campeonatos/novo" />}>
            <Plus className="h-4 w-4" /> Novo Campeonato
          </Button>
        }
      />

      {loading ? null : tournaments.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={canSeeAll ? 'Nenhum campeonato cadastrado' : 'Você ainda não tem campeonatos'}
          description={canSeeAll ? undefined : 'Crie seu primeiro campeonato para começar a organizar times, fases e partidas.'}
          action={
            <Button render={<Link href="/admin/campeonatos/novo" />}>
              <Plus className="h-4 w-4" /> Criar primeiro campeonato
            </Button>
          }
        />
      ) : canSeeAll ? (
        <TournamentSections tournaments={tournaments} userId={user?.id} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((t) => (
            <TournamentCard key={t.id} tournament={t} href={`/admin/campeonatos/${t.id}`} />
          ))}
        </div>
      )}
    </PageShell>
  );
}
