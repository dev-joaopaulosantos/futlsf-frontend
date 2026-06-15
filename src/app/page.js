/*
 * page.js (raiz) — a home pública, com a lista de campeonatos.
 *
 * Este é um SERVER COMPONENT (repare na ausência de 'use client' e na função
 * `async` no componente). Ele roda no servidor, busca os dados e já envia o HTML
 * pronto — bom para velocidade e para o público não autenticado.
 */
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import TournamentCard from '@/components/tournament/TournamentCard';
import { publicFetch } from '@/lib/publicFetch';
import { Trophy } from 'lucide-react';

/**
 * Busca a lista pública de campeonatos. Em caso de erro, devolve [] para a
 * página ainda renderizar (mostrando "nenhum campeonato") em vez de quebrar.
 *
 * ISR (Incremental Static Regeneration): `next: { revalidate: 60 }` faz o Next
 * guardar (cachear) o resultado e só refazer a busca a cada 60s. Assim a home
 * fica rápida e não consulta a API a cada visita.
 */
async function getTournaments() {
  try {
    // ISR: revalida a lista pública a cada 60s.
    const json = await publicFetch('/tournaments', { next: { revalidate: 60 } });
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const tournaments = await getTournaments();
  const sorted = [...tournaments].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary/30 via-background to-background hero-pattern overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 text-sm text-accent font-medium mb-6">
            <Trophy className="h-4 w-4" />
            Sistema de Campeonatos
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Fut Lagoense
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Acompanhe os campeonatos, tabelas de classificação e resultados em tempo real.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Campeonatos</h2>
          <span className="text-sm text-muted-foreground">
            {sorted.length} campeonato{sorted.length !== 1 ? 's' : ''}
          </span>
        </div>

        {sorted.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Nenhum campeonato cadastrado ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sorted.map((t) => (
              <TournamentCard key={t.id} tournament={t} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
