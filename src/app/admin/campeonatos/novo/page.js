'use client';
/*
 * Rota /admin/campeonatos/novo — passo 1 da criação de um campeonato.
 * Cria via POST /tournaments e, ao concluir, redireciona para a página do
 * campeonato recém-criado (onde se cadastram times, fases e partidas).
 */
import { useRouter } from 'next/navigation';
import TournamentForm from '@/components/forms/TournamentForm';
import PageShell from '@/components/ui/page-shell';
import PageHeader from '@/components/ui/page-header';
import { Card, CardContent } from '@/components/ui/card';
import InfoCallout from '@/components/ui/info-callout';
import api from '@/lib/api';
import { toast } from 'sonner';
import { notifyError } from '@/lib/handleApi';
import { useState } from 'react';
import { HINTS } from '@/lib/hints';

export default function NovoCampeonatoPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(values) {
    setLoading(true);
    try {
      const { data } = await api.post('/tournaments', values);
      toast.success('Campeonato criado com sucesso!');
      router.push(`/admin/campeonatos/${data.data.id}`);
    } catch (err) {
      notifyError(err, 'Erro ao criar campeonato.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell size="sm">
      <PageHeader
        title="Novo Campeonato"
        subtitle="Passo 1 de 4 — informações básicas"
        backHref="/admin/campeonatos"
      />

      <InfoCallout variant="info" title="Como funciona">
        {HINTS.novoCampeonato}
      </InfoCallout>

      <Card>
        <CardContent>
          <TournamentForm onSubmit={handleSubmit} loading={loading} />
        </CardContent>
      </Card>
    </PageShell>
  );
}
