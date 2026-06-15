'use client';
/*
 * Rota .../fases/[phaseId]/partidas — administra as partidas de uma fase de
 * MATA-MATA (KNOCKOUT), que não tem grupos. Partes dinâmicas [id] e [phaseId]
 * lidas com useParams. CRUD de partidas com registro de placar (ida/volta/único).
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Plus, Pencil, Trash2, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Card } from '@/components/ui/card';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import InfoCallout from '@/components/ui/info-callout';
import EmptyState from '@/components/ui/empty-state';
import MatchForm from '@/components/forms/MatchForm';
import { formatDate, statusLabel, legLabel, cn } from '@/lib/utils';
import Pagination, { PageSizeSelector } from '@/components/ui/pagination';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { HINTS } from '@/lib/hints';

export default function KnockoutMatchesPage() {
  const { id, phaseId } = useParams();
  const [phase, setPhase] = useState(null);
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editMatch, setEditMatch] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { page, setPage, totalPages, paged: pagedMatches, pageSize, setPageSize } = usePagination(matches, 10);

  async function load() {
    const [phaseRes, matchRes, teamsRes] = await Promise.all([
      api.get(`/phases/${phaseId}`),
      api.get(`/matches?phaseId=${phaseId}`),
      api.get(`/tournaments/${id}/teams`),
    ]);
    setPhase(phaseRes.data.data);
    setMatches(matchRes.data.data ?? []);
    setTeams(teamsRes.data.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [phaseId]);

  async function handleCreate(values) {
    setSaving(true);
    try {
      await api.post('/matches', { ...values, phaseId: parseInt(phaseId), groupId: null });
      toast.success('Partida criada!');
      setCreateOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao criar partida.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(values) {
    setSaving(true);
    try {
      await api.put(`/matches/${editMatch.id}`, values);
      toast.success('Partida atualizada!');
      setEditMatch(null);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao atualizar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(matchId) {
    setConfirmTarget(matchId);
  }

  async function handleDeleteConfirm() {
    const matchId = confirmTarget;
    setConfirmTarget(null);
    try {
      await api.delete(`/matches/${matchId}`);
      toast.success('Partida excluída.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao excluir.');
    }
  }

  return (
    <PageShell>
      <PageHeader
        title={phase?.name ?? 'Partidas'}
        subtitle="Mata-Mata — confrontos eliminatórios"
        backHref={`/admin/campeonatos/${id}/fases`}
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Nova Partida
          </Button>
        }
      />

      <InfoCallout variant="tip" title="Lançando as partidas">
        {HINTS.partidas}
      </InfoCallout>

      {loading ? null : matches.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma partida cadastrada"
          description="Crie a primeira partida desta fase para começar a registrar resultados."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Criar primeira partida
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <PageSizeSelector pageSize={pageSize} onPageSizeChange={setPageSize} />
            <span className="text-xs text-muted-foreground">{matches.length} no total</span>
          </div>
          <div className="space-y-2">
          {pagedMatches.map((match) => (
            <Card key={match.id} className="space-y-2 px-4 py-3">
              <div className="flex items-center gap-2">
                <Badge
                  className={cn(
                    'shrink-0 text-xs',
                    match.status === 'FINISHED'
                      ? 'border-primary/30 bg-primary/15 text-primary hover:bg-primary/15'
                      : 'border-accent/30 text-accent',
                  )}
                  variant="outline"
                >
                  {statusLabel(match.status)}
                </Badge>
                <div className="flex flex-1 items-center justify-center gap-2">
                  {match.leg && match.leg !== 'SINGLE' && (
                    <Badge variant="outline" className="shrink-0 text-xs">
                      {legLabel(match.leg)}
                    </Badge>
                  )}
                  <span className="hidden text-xs text-muted-foreground sm:block">{formatDate(match.matchDate)}</span>
                </div>
                <div className="flex items-center">
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" onClick={() => setEditMatch(match)} aria-label="Editar partida" />}>
                      <Pencil className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Editar partida</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(match.id)} aria-label="Excluir partida" />}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent>Excluir partida</TooltipContent>
                  </Tooltip>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex-1 truncate text-right font-medium">{match.home_team?.name}</span>
                {match.status === 'FINISHED' ? (
                  <span className="scoreboard shrink-0 rounded bg-muted px-2 py-0.5 font-bold">
                    {match.homeScore} × {match.awayScore}
                  </span>
                ) : (
                  <span className="shrink-0 text-xs text-muted-foreground">vs</span>
                )}
                <span className="flex-1 truncate font-medium">{match.away_team?.name}</span>
              </div>
            </Card>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(o) => !o && setConfirmTarget(null)}
        title="Excluir partida"
        description="Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nova Partida — {phase?.name}</DialogTitle></DialogHeader>
          <MatchForm teams={teams} showLeg onSubmit={handleCreate} loading={saving} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editMatch} onOpenChange={(o) => !o && setEditMatch(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar Partida</DialogTitle></DialogHeader>
          {editMatch && (
            <MatchForm
              teams={teams}
              showLeg
              defaultValues={{
                homeTeamId: editMatch.homeTeamId,
                awayTeamId: editMatch.awayTeamId,
                homeScore: editMatch.homeScore,
                awayScore: editMatch.awayScore,
                status: editMatch.status,
                leg: editMatch.leg ?? 'SINGLE',
                matchDate: editMatch.matchDate?.split('T')[0],
              }}
              onSubmit={handleUpdate}
              loading={saving}
            />
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
