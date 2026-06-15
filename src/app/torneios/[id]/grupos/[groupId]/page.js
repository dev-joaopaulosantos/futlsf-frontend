'use client';
/*
 * Rota /torneios/[id]/grupos/[groupId] — página pública de um grupo.
 *
 * DUAS partes dinâmicas na URL: [id] (campeonato) e [groupId] (grupo); ambas
 * lidas com `useParams()`. Mostra a classificação e as partidas do grupo em
 * abas (Tabs), com paginação nas partidas via `usePagination`.
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import StandingsTable from '@/components/tournament/StandingsTable';
import MatchCard from '@/components/tournament/MatchCard';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Pagination, { PageSizeSelector } from '@/components/ui/pagination';
import { usePagination } from '@/hooks/usePagination';
import { publicFetch } from '@/lib/publicFetch';
import { ArrowLeft } from 'lucide-react';

export default function GroupPage() {
  const { id, groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [standings, setStandings] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const { page, setPage, totalPages, paged: pagedMatches, pageSize, setPageSize } = usePagination(matches, 10);

  // Busca, em paralelo, os dados do grupo, sua classificação e suas partidas.
  useEffect(() => {
    async function load() {
      const [gData, sData, mData] = await Promise.all([
        publicFetch(`/groups/${groupId}`),
        publicFetch(`/groups/${groupId}/standings`),
        publicFetch(`/matches?groupId=${groupId}`),
      ]);
      setGroup(gData.data);
      setStandings(sData.data ?? []);
      setMatches(mData.data ?? []);
      setLoading(false);
    }
    load();
  }, [groupId]);

  if (loading) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8">
        <div className="flex items-center gap-3">
          <Link href={`/torneios/${id}`} className="text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold">{group?.name}</h1>
        </div>

        <Tabs defaultValue="classificacao">
          <TabsList>
            <TabsTrigger value="classificacao">Classificação</TabsTrigger>
            <TabsTrigger value="partidas">Partidas ({matches.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="classificacao">
            <StandingsTable standings={standings} />
          </TabsContent>

          <TabsContent value="partidas">
            {matches.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma partida registrada.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <PageSizeSelector pageSize={pageSize} onPageSizeChange={setPageSize} />
                  <span className="text-xs text-muted-foreground">{matches.length} no total</span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {pagedMatches.map((m) => <MatchCard key={m.id} match={m} />)}
                </div>
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
