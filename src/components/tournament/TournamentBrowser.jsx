'use client';

import { useMemo, useState } from 'react';
import { Search, Trophy } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import TournamentCard from '@/components/tournament/TournamentCard';
import { TOURNAMENT_STATUS_OPTIONS } from '@/lib/utils';
import { cn } from '@/lib/utils';

/**
 * TournamentBrowser — lista pública de campeonatos com busca por nome e filtro
 * por status. Recebe a lista já carregada (e ordenada) pelo Server Component da
 * home e faz a filtragem no cliente, preservando o fetch/ISR no servidor.
 *
 * @param {object} props
 * @param {Array} props.tournaments - campeonatos a exibir.
 */
export default function TournamentBrowser({ tournaments }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tournaments.filter((t) => {
      const matchesName = !q || t.name?.toLowerCase().includes(q);
      const matchesStatus = status === 'ALL' || t.status === status;
      return matchesName && matchesStatus;
    });
  }, [tournaments, query, status]);

  // "Todos" + os status do domínio, para os chips de filtro.
  const statusChips = [{ value: 'ALL', label: 'Todos' }, ...TOURNAMENT_STATUS_OPTIONS];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar campeonato..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {statusChips.map((chip) => (
            <Button
              key={chip.value}
              variant={status === chip.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatus(chip.value)}
            >
              {chip.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Campeonatos</h2>
        <span className="text-sm text-muted-foreground">
          {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className={cn('text-center py-20 text-muted-foreground')}>
          <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Nenhum campeonato encontrado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <TournamentCard key={t.id} tournament={t} />
          ))}
        </div>
      )}
    </div>
  );
}
