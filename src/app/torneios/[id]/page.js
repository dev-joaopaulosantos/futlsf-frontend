'use client';
/*
 * Rota dinâmica /torneios/[id] — página pública de um campeonato.
 *
 * ROTA DINÂMICA: a pasta `[id]` casa com qualquer valor na URL (ex.:
 * /torneios/7). Lemos esse valor com o hook `useParams()` → `id`.
 *
 * Client Component porque tem navegação por fases interativa: o usuário troca a
 * fase ativa e a página recarrega os dados daquela fase (grupos ou partidas).
 */
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PhaseNav from '@/components/tournament/PhaseNav';
import MatchCard from '@/components/tournament/MatchCard';
import StandingsTable from '@/components/tournament/StandingsTable';
import { Trophy, Users, Layers, Award, Medal, Crown, UserCog, ChevronDown, Goal, BarChart3, CheckCircle2, CalendarClock, History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleTrigger, CollapsiblePanel } from '@/components/ui/collapsible';
import { phaseTypeLabel, tournamentStatusLabel, tournamentStatusClass, cn } from '@/lib/utils';
import { publicFetch } from '@/lib/publicFetch';
import Link from 'next/link';

export default function TournamentPage() {
  const { id } = useParams(); // valor da parte [id] da URL
  const [tournament, setTournament] = useState(null);
  const [phases, setPhases] = useState([]);
  const [activePhaseId, setActivePhaseId] = useState(null);
  const [groups, setGroups] = useState([]);
  const [matches, setMatches] = useState([]);
  const [allMatches, setAllMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upcomingOpen, setUpcomingOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);

  // 1º efeito: ao abrir, busca o campeonato e suas fases EM PARALELO
  // (Promise.all espera as duas terminarem). Já seleciona a primeira fase.
  useEffect(() => {
    async function load() {
      const [tData, pData] = await Promise.all([
        publicFetch(`/tournaments/${id}`),
        publicFetch(`/phases?tournamentId=${id}`),
      ]);
      setTournament(tData.data);
      const sorted = (pData.data ?? []).sort((a, b) => a.order - b.order);
      setPhases(sorted);
      if (sorted.length > 0) setActivePhaseId(sorted[0].id);
      setLoading(false);
    }
    load();
  }, [id]);

  // 2º efeito: roda sempre que a fase ativa muda. Carrega grupos (se LEAGUE) ou
  // partidas (se KNOCKOUT) daquela fase.
  useEffect(() => {
    if (!activePhaseId) return;
    const phase = phases.find((p) => p.id === activePhaseId);

    async function loadPhaseData() {
      if (phase?.type === 'LEAGUE') {
        const data = await publicFetch(`/groups?phaseId=${activePhaseId}`);
        setGroups(data.data ?? []);
        setMatches([]);
      } else {
        const data = await publicFetch(`/matches?phaseId=${activePhaseId}`);
        setMatches(data.data ?? []);
        setGroups([]);
      }
    }
    loadPhaseData();
  }, [activePhaseId, phases]);

  // 3º efeito: agrega TODAS as partidas do torneio (de todas as fases) para a
  // agenda e as estatísticas. Busca por fase em paralelo e concatena. Toda
  // partida tem phaseId (mesmo as de grupo), então /matches?phaseId= cobre tudo.
  useEffect(() => {
    if (phases.length === 0) return;
    Promise.all(phases.map((p) => publicFetch(`/matches?phaseId=${p.id}`)))
      .then((res) => setAllMatches(res.flatMap((r) => r.data ?? [])))
      .catch(() => setAllMatches([]));
  }, [phases]);

  // Estatísticas do campeonato (computadas a partir das partidas agregadas).
  const stats = useMemo(() => {
    const finished = allMatches.filter((m) => m.status === 'FINISHED');
    const scheduled = allMatches.filter((m) => m.status === 'SCHEDULED');
    const goals = finished.reduce((sum, m) => sum + (m.homeScore ?? 0) + (m.awayScore ?? 0), 0);
    return {
      total: allMatches.length,
      played: finished.length,
      scheduled: scheduled.length,
      goals,
      avg: finished.length ? (goals / finished.length).toFixed(1) : '0.0',
    };
  }, [allMatches]);

  // Próximas partidas (agendadas com data, em ordem crescente) e últimos
  // resultados (encerradas, ordem decrescente). Limitados a 6 cada.
  const upcoming = useMemo(() => (
    allMatches
      .filter((m) => m.status === 'SCHEDULED' && m.matchDate)
      .sort((a, b) => new Date(a.matchDate) - new Date(b.matchDate))
      .slice(0, 6)
  ), [allMatches]);

  const recent = useMemo(() => (
    allMatches
      .filter((m) => m.status === 'FINISHED')
      .sort((a, b) => new Date(b.matchDate ?? 0) - new Date(a.matchDate ?? 0))
      .slice(0, 6)
  ), [allMatches]);

  if (loading) return null;

  if (!tournament) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Campeonato não encontrado.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const activePhase = phases.find((p) => p.id === activePhaseId);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Banner do campeonato */}
      <section className="bg-gradient-to-r from-primary/20 via-background to-background border-b border-border/40">
        <div className="max-w-6xl mx-auto px-4 py-10 flex items-center gap-6">
          <div className="w-20 h-20 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 overflow-hidden">
            {tournament.logoUrl ? (
              <img src={tournament.logoUrl} alt={tournament.name} className="w-full h-full object-cover" />
            ) : (
              <Trophy className="h-10 w-10 text-primary" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold">{tournament.name}</h1>
              <Badge variant="outline" className={cn('text-xs', tournamentStatusClass(tournament.status))}>
                {tournamentStatusLabel(tournament.status)}
              </Badge>
            </div>
            {tournament.description && (
              <p className="text-muted-foreground mt-1">{tournament.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{tournament.teams?.length ?? 0} times</span>
              <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" />{phases.length} {phases.length === 1 ? 'fase' : 'fases'}</span>
              {tournament.organizerName && (
                <span className="flex items-center gap-1"><UserCog className="h-3.5 w-3.5" />{tournament.organizerName}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 space-y-6">
        {stats.total > 0 && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard icon={CheckCircle2} label="Partidas realizadas" value={`${stats.played}/${stats.total}`} />
            <StatCard icon={CalendarClock} label="Partidas agendadas" value={stats.scheduled} />
            <StatCard icon={Goal} label="Gols no campeonato" value={stats.goals} />
            <StatCard icon={BarChart3} label="Média de gols/jogo" value={stats.avg} />
          </div>
        )}

        <TournamentResults tournament={tournament} />

        {(upcoming.length > 0 || recent.length > 0) && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            {upcoming.length > 0 && (
              <Collapsible
                open={upcomingOpen}
                onOpenChange={setUpcomingOpen}
                className="rounded-xl border border-border/50 bg-card/40 p-5"
              >
                <CollapsibleTrigger className="group flex w-full items-center gap-2">
                  <CalendarClock className="h-5 w-5 text-accent" />
                  <h2 className="text-lg font-semibold">Próximas partidas</h2>
                  <span className="text-sm text-muted-foreground">({upcoming.length})</span>
                  <ChevronDown className="ml-auto h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsiblePanel>
                  <div className="space-y-3 pt-4">
                    {upcoming.map((m) => <MatchCard key={m.id} match={m} />)}
                  </div>
                </CollapsiblePanel>
              </Collapsible>
            )}
            {recent.length > 0 && (
              <Collapsible
                open={recentOpen}
                onOpenChange={setRecentOpen}
                className="rounded-xl border border-border/50 bg-card/40 p-5"
              >
                <CollapsibleTrigger className="group flex w-full items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold">Últimos resultados</h2>
                  <span className="text-sm text-muted-foreground">({recent.length})</span>
                  <ChevronDown className="ml-auto h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsiblePanel>
                  <div className="space-y-3 pt-4">
                    {recent.map((m) => <MatchCard key={m.id} match={m} />)}
                  </div>
                </CollapsiblePanel>
              </Collapsible>
            )}
          </div>
        )}

        {phases.length === 0 ? (
          <p className="text-center text-muted-foreground py-10">Nenhuma fase cadastrada ainda.</p>
        ) : (
          <>
            <PhaseNav phases={phases} activeId={activePhaseId} onSelect={setActivePhaseId} />

            {activePhase?.type === 'LEAGUE' ? (
              <div className="space-y-6">
                <h2 className="font-semibold text-lg">{phaseTypeLabel('LEAGUE')}</h2>
                {groups.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhum grupo cadastrado.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {groups.map((group) => (
                      <Link key={group.id} href={`/torneios/${id}/grupos/${group.id}`}>
                        <div className="bg-card border border-border/50 rounded-lg p-5 hover:border-primary/40 transition-colors cursor-pointer">
                          <h3 className="font-semibold mb-3">{group.name}</h3>
                          <ul className="space-y-1">
                            {group.members?.map((m) => (
                              <li key={m.teamId} className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                                  {m.team?.name?.charAt(0)}
                                </span>
                                {m.team?.name}
                              </li>
                            ))}
                          </ul>
                          <p className="text-xs text-primary mt-3">Ver classificação →</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="font-semibold text-lg">{activePhase?.name} — Mata-Mata</h2>
                {matches.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhuma partida cadastrada.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {matches.map((m) => <MatchCard key={m.id} match={m} />)}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

/**
 * Sub-componente: cartão de uma estatística do campeonato (ícone + valor + rótulo).
 */
function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card/40 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

/**
 * Sub-componente: bloco de "Resultados & Premiação" (pódio, prêmios
 * individuais e premiações). Se não houver nada preenchido, não renderiza nada
 * (retorna null), para a seção simplesmente não aparecer.
 */
function TournamentResults({ tournament }) {
  const podium = [
    { team: tournament.champion, label: 'Campeão', icon: Crown, color: 'text-accent' },
    { team: tournament.runnerUp, label: 'Vice-campeão', icon: Medal, color: 'text-muted-foreground' },
    { team: tournament.thirdPlace, label: 'Terceiro lugar', icon: Medal, color: 'text-muted-foreground' },
  ].filter((p) => p.team);

  const individuals = [
    { name: tournament.topScorerName, team: tournament.topScorerTeam, label: 'Artilheiro' },
    { name: tournament.bestPlayerName, team: tournament.bestPlayerTeam, label: 'Melhor jogador' },
    { name: tournament.bestGoalkeeperName, team: tournament.bestGoalkeeperTeam, label: 'Melhor goleiro' },
  ].filter((i) => i.name);

  const awards = tournament.awards ?? [];

  // Começa sempre recolhido (mobile e desktop); o usuário expande se quiser.
  const [open, setOpen] = useState(false);

  if (podium.length === 0 && individuals.length === 0 && awards.length === 0) return null;

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="rounded-xl border border-border/50 bg-card/40 p-5 md:p-6"
    >
      <CollapsibleTrigger className="group flex w-full items-center gap-2">
        <Trophy className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">Resultados & Premiação</h2>
        <ChevronDown className="ml-auto h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-180" />
      </CollapsibleTrigger>

      <CollapsiblePanel>
        <div className="space-y-6 pt-6">
      {podium.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {podium.map((p) => (
            <div key={p.label} className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/40 p-4">
              <p.icon className={cn('h-7 w-7 shrink-0', p.color)} />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{p.label}</p>
                <p className="truncate font-semibold">{p.team.name}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {individuals.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {individuals.map((i) => (
            <div key={i.label} className="rounded-lg border border-border/50 bg-background/40 p-4">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Award className="h-3.5 w-3.5" /> {i.label}
              </p>
              <p className="mt-1 font-semibold">{i.name}</p>
              {i.team && <p className="text-xs text-muted-foreground">{i.team.name}</p>}
            </div>
          ))}
        </div>
      )}

      {awards.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Premiações</h3>
          <ul className="divide-y divide-border/40 overflow-hidden rounded-lg border border-border/50">
            {awards.map((a, i) => (
              <li key={i} className="flex items-center justify-between gap-4 bg-background/40 px-4 py-2.5 text-sm">
                <span className="font-medium">{a.title}</span>
                <span className="text-right text-muted-foreground">{a.prize}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
