'use client';
/*
 * Rota /admin/campeonatos/[id]/fases — CRUD das fases do campeonato. Rota
 * dinâmica ([id] via useParams). Cada fase leva às suas sub-páginas (grupos ou
 * partidas). Lista ordenada pelo campo `order`.
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Trash2, Layers } from 'lucide-react';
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
import PhaseForm from '@/components/forms/PhaseForm';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { phaseTypeLabel } from '@/lib/utils';
import { HINTS } from '@/lib/hints';

export default function FasesPage() {
  const { id } = useParams();
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  async function load() {
    const { data } = await api.get(`/phases?tournamentId=${id}`);
    setPhases((data.data ?? []).sort((a, b) => a.order - b.order));
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function handleCreate(values) {
    setSaving(true);
    try {
      await api.post('/phases', { ...values, tournamentId: parseInt(id) });
      toast.success('Fase criada!');
      setCreateOpen(false);
      load();
    } catch (err) {
      notifyError(err, 'Erro ao criar fase.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(phaseId) {
    setConfirmTarget(phaseId);
  }

  async function handleDeleteConfirm() {
    const phaseId = confirmTarget;
    setConfirmTarget(null);
    try {
      await api.delete(`/phases/${phaseId}`);
      toast.success('Fase excluída.');
      load();
    } catch (err) {
      notifyError(err, 'Erro ao excluir.');
    }
  }

  return (
    <PageShell>
      <PageHeader
        title="Fases do Campeonato"
        subtitle="Passo 3 de 4 — defina o formato da competição"
        backHref={`/admin/campeonatos/${id}`}
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Nova Fase
          </Button>
        }
      />

      <InfoCallout variant="tip" title="Como montar as fases">
        {HINTS.fases}
      </InfoCallout>

      {loading ? null : phases.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Nenhuma fase cadastrada"
          description="Crie a primeira fase para definir como os jogos vão acontecer."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Criar primeira fase
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          {phases.map((phase) => (
            <div key={phase.id} className="flex items-center gap-3 border-b border-border/30 px-4 py-4 last:border-0">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{phase.name}</span>
                  <Badge variant="outline" className="text-xs">{phaseTypeLabel(phase.type)}</Badge>
                  <span className="text-xs text-muted-foreground">Ordem: {phase.order}</span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                render={
                  <Link href={`/admin/campeonatos/${id}/fases/${phase.id}/${phase.type === 'LEAGUE' ? 'grupos' : 'partidas'}`} />
                }
              >
                {phase.type === 'LEAGUE' ? 'Grupos' : 'Partidas'} →
              </Button>

              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(phase.id)} aria-label="Excluir fase" />}>
                  <Trash2 className="h-4 w-4" />
                </TooltipTrigger>
                <TooltipContent>Excluir fase</TooltipContent>
              </Tooltip>
            </div>
          ))}
        </Card>
      )}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(o) => !o && setConfirmTarget(null)}
        title="Excluir fase"
        description="Todos os grupos e partidas desta fase serão apagados."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nova Fase</DialogTitle></DialogHeader>
          <PhaseForm onSubmit={handleCreate} loading={saving} />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
