'use client';
/*
 * Rota /admin/campeonatos/[id] — "central" (hub) de gestão de um campeonato.
 *
 * Rota dinâmica: [id] vem da URL via `useParams()`. É a página de onde o
 * organizador acessa tudo do campeonato: editar dados, registrar resultados,
 * gerenciar times/fases e excluir. Mostra também os "próximos passos" de
 * configuração (buildSetupSteps) com base no que já foi cadastrado.
 */
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Users, Layers, Trash2, ExternalLink, Pencil, Check, Circle, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Card, CardContent } from '@/components/ui/card';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import TournamentForm from '@/components/forms/TournamentForm';
import TournamentResultsForm from '@/components/forms/TournamentResultsForm';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { cn, phaseTypeLabel, tournamentStatusLabel, tournamentStatusClass } from '@/lib/utils';
import { buildSetupSteps } from '@/lib/hints';

export default function AdminTournamentHub() {
  const { id } = useParams();
  const router = useRouter();
  const [tournament, setTournament] = useState(null);
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchesCount, setMatchesCount] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function load() {
    const [tRes, pRes] = await Promise.all([
      api.get(`/tournaments/${id}`),
      api.get(`/phases?tournamentId=${id}`),
    ]);
    setTournament(tRes.data.data);
    const loadedPhases = (pRes.data.data ?? []).sort((a, b) => a.order - b.order);
    setPhases(loadedPhases);

    if (loadedPhases.length > 0) {
      const counts = await Promise.all(
        loadedPhases.map((p) => api.get(`/matches?phaseId=${p.id}`).then((r) => r.data.data?.length ?? 0))
      );
      setMatchesCount(counts.reduce((a, b) => a + b, 0));
    }

    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function handleEdit(values) {
    setSaving(true);
    try {
      await api.put(`/tournaments/${id}`, values);
      toast.success('Campeonato atualizado!');
      setEditOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleResults(values) {
    setSaving(true);
    try {
      await api.put(`/tournaments/${id}`, values);
      toast.success('Resultados salvos!');
      setResultsOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao salvar resultados.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleteOpen(true);
  }

  async function handleDeleteConfirm() {
    setDeleteOpen(false);
    try {
      await api.delete(`/tournaments/${id}`);
      toast.success('Campeonato excluído.');
      router.push('/admin');
    } catch (err) {
      notifyError(err, 'Erro ao excluir.');
    }
  }

  if (loading) return null;
  if (!tournament) return <PageShell><p className="text-muted-foreground">Campeonato não encontrado.</p></PageShell>;

  const teamsCount = tournament.teams?.length ?? 0;
  const steps = buildSetupSteps({ teamsCount, phasesCount: phases.length, matchesCount });

  return (
    <PageShell>
      <PageHeader
        title={tournament.name}
        subtitle={tournament.description || 'Painel de gestão do campeonato'}
        backHref="/admin/campeonatos"
        actions={
          <>
            <Button variant="outline" render={<Link href={`/torneios/${id}`} target="_blank" />}>
              <ExternalLink className="h-3.5 w-3.5" /> Ver público
            </Button>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil className="h-3.5 w-3.5" /> Editar
            </Button>
            <Tooltip>
              <TooltipTrigger render={<Button variant="destructive" size="icon" onClick={handleDelete} aria-label="Excluir campeonato" />}>
                <Trash2 className="h-3.5 w-3.5" />
              </TooltipTrigger>
              <TooltipContent>Excluir campeonato</TooltipContent>
            </Tooltip>
          </>
        }
      />

      {/* Guia de próximos passos */}
      <Card>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Próximos passos</h2>
            <span className="text-xs text-muted-foreground">
              {steps.filter((s) => s.done).length}/{steps.length} concluídos
            </span>
          </div>
          <ul className="space-y-2">
            {steps.map((s) => (
              <li key={s.key} className="flex items-center gap-3 text-sm">
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full',
                    s.done ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground',
                  )}
                >
                  {s.done ? <Check className="h-3 w-3" /> : <Circle className="h-2 w-2 fill-current" />}
                </span>
                <span className={cn(s.done && 'text-muted-foreground line-through')}>{s.label}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Cards de ação */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActionCard
          icon={Users}
          title="Times"
          description={`${teamsCount} ${teamsCount === 1 ? 'time adicionado' : 'times adicionados'}`}
          href={`/admin/campeonatos/${id}/times`}
        />
        <ActionCard
          icon={Layers}
          title="Fases"
          description={`${phases.length} ${phases.length === 1 ? 'fase cadastrada' : 'fases cadastradas'}`}
          href={`/admin/campeonatos/${id}/fases`}
        />
      </div>

      {/* Resultados & Premiação */}
      <Card>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-accent" />
              <h2 className="font-semibold">Resultados & Premiação</h2>
              <Badge variant="outline" className={cn('text-xs', tournamentStatusClass(tournament.status))}>
                {tournamentStatusLabel(tournament.status)}
              </Badge>
            </div>
            <Button variant="outline" onClick={() => setResultsOpen(true)}>
              <Pencil className="h-3.5 w-3.5" /> Editar resultados
            </Button>
          </div>

          {tournament.champion ? (
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
              <span><strong className="text-foreground">Campeão:</strong> {tournament.champion.name}</span>
              {tournament.runnerUp && <span><strong className="text-foreground">Vice:</strong> {tournament.runnerUp.name}</span>}
              {tournament.thirdPlace && <span><strong className="text-foreground">3º:</strong> {tournament.thirdPlace.name}</span>}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Defina o status, o pódio (campeão, vice, 3º), as premiações individuais e os prêmios do campeonato.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Fases rápidas */}
      {phases.length > 0 && (
        <Card>
          <CardContent className="space-y-1">
            <h2 className="mb-2 font-semibold">Fases</h2>
            {phases.map((phase) => (
              <div key={phase.id} className="flex items-center justify-between border-b border-border/30 py-2 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{phase.name}</span>
                  <Badge variant="outline" className="text-xs">{phaseTypeLabel(phase.type)}</Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  render={
                    <Link
                      href={`/admin/campeonatos/${id}/fases/${phase.id}/${phase.type === 'LEAGUE' ? 'grupos' : 'partidas'}`}
                    />
                  }
                >
                  {phase.type === 'LEAGUE' ? 'Grupos' : 'Partidas'} →
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir campeonato"
        description="Todas as fases, grupos, times e partidas serão apagados permanentemente."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Campeonato</DialogTitle>
          </DialogHeader>
          <TournamentForm
            defaultValues={{
              name: tournament.name,
              description: tournament.description,
              logoUrl: tournament.logoUrl,
              organizerName: tournament.organizerName,
            }}
            onSubmit={handleEdit}
            loading={saving}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={resultsOpen} onOpenChange={setResultsOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Resultados & Premiação</DialogTitle>
          </DialogHeader>
          <TournamentResultsForm
            tournament={tournament}
            teams={tournament.teams ?? []}
            onSubmit={handleResults}
            loading={saving}
          />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

function ActionCard({ icon: Icon, title, description, href }) {
  return (
    <Link href={href}>
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="flex h-full items-center gap-4 rounded-xl border border-border/60 bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </motion.div>
    </Link>
  );
}
