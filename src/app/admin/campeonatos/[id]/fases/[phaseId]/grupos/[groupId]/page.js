'use client';
/*
 * Rota .../grupos/[groupId] — administra as partidas de um grupo e mostra a
 * classificação (em abas). TRÊS partes dinâmicas na URL ([id], [phaseId],
 * [groupId]), lidas com useParams. Ao salvar resultados, a classificação é
 * recalculada pelo backend (ver GroupController.getStandings).
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import MatchForm from '@/components/forms/MatchForm';
import StandingsTable from '@/components/tournament/StandingsTable';
import Pagination, { PageSizeSelector } from '@/components/ui/pagination';
import { usePagination } from '@/hooks/usePagination';
import { formatDate, statusLabel, legLabel, cn } from '@/lib/utils';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';

export default function GroupMatchesPage() {
  const { id, phaseId, groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [matches, setMatches] = useState([]);
  const [standings, setStandings] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editMatch, setEditMatch] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const { page, setPage, totalPages, paged: pagedMatches, pageSize, setPageSize } = usePagination(matches, 10);

  async function load() {
    const [gRes, mRes, sRes] = await Promise.all([
      api.get(`/groups/${groupId}`),
      api.get(`/matches?groupId=${groupId}`),
      api.get(`/groups/${groupId}/standings`),
    ]);
    const groupData = gRes.data.data;
    setGroup(groupData);
    setMatches(mRes.data.data ?? []);
    setStandings(sRes.data.data ?? []);
    setTeams((groupData?.members ?? []).map((m) => m.team).filter(Boolean));
    setLoading(false);
  }

  useEffect(() => { load(); }, [groupId]);

  async function handleCreate(values) {
    setSaving(true);
    try {
      await api.post('/matches', { ...values, phaseId: parseInt(phaseId), groupId: parseInt(groupId) });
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

  if (loading) return null;

  return (
    <PageShell>
      <PageHeader
        title={group?.name ?? 'Grupo'}
        subtitle="Classificação e partidas do grupo"
        backHref={`/admin/campeonatos/${id}/fases/${phaseId}/grupos`}
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Nova Partida
          </Button>
        }
      />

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
            <div className="rounded-xl border border-dashed border-border/70 py-8 text-center text-sm text-muted-foreground">
              Nenhuma partida cadastrada.
            </div>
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
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditMatch(match)} aria-label="Editar partida">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => setConfirmTarget(match.id)} aria-label="Excluir partida">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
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
        </TabsContent>
      </Tabs>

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
          <DialogHeader><DialogTitle>Nova Partida</DialogTitle></DialogHeader>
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
